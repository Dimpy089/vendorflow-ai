const requiredDocs=['incorporation','tax_certificate','bank_proof'];
const clean=s=>(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
function validGSTIN(value){
 if(!value)return false;
 const v=value.toUpperCase().replace(/\s/g,'');
 return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v);
}
function add(checks,issues,key,label,status,message,code,severity='warning',field=''){
 checks.push({key,label,status,message});
 if(status!=='passed')issues.push({code,severity,field,message,resolution:status==='failed'?'Correct the submitted information and provide supporting evidence':'Provide clarification or an updated document'});
}
export function verifyVendor(vendor){
 const checks=[],issues=[];
 const docs=vendor.documents||[];
 for(const type of requiredDocs){
  const present=docs.some(d=>d.type===type);
  add(checks,issues,`document_${type}`,`${type.replaceAll('_',' ')} document`,present?'passed':'warning',present?'Required document uploaded':`Missing ${type.replaceAll('_',' ')} document`,`MISSING_${type.toUpperCase()}`, 'warning','documents');
 }
 const holder=clean(vendor.bank?.accountHolder),legal=clean(vendor.legalName);
 const nameMatch=holder===legal || (holder.length>4&&legal.length>4&&(holder.includes(legal)||legal.includes(holder)));
 add(checks,issues,'bank_name_match','Bank account name match',nameMatch?'passed':'failed',nameMatch?'Bank account holder matches legal entity':`Bank account holder "${vendor.bank?.accountHolder}" does not match legal name "${vendor.legalName}"`,'BANK_NAME_MISMATCH','critical','bank.accountHolder');
 const taxValid=vendor.taxIdType!=='GSTIN'||validGSTIN(vendor.taxId);
 add(checks,issues,'tax_format','Tax registration format',taxValid?'passed':'failed',taxValid?'Tax ID format is valid for selected type':'GSTIN format is invalid. Expected 15-character Indian GSTIN format','INVALID_TAX_FORMAT','critical','taxId');
 const ifscValid=/^[A-Z]{4}0[A-Z0-9]{6}$/.test((vendor.bank?.ifsc||'').toUpperCase());
 add(checks,issues,'ifsc_format','Bank routing code format',ifscValid?'passed':'warning',ifscValid?'IFSC format is valid': 'IFSC format does not match the expected 11-character pattern','INVALID_IFSC','warning','bank.ifsc');
 const duplicate=vendor._duplicateFound===true;
 add(checks,issues,'duplicate_vendor','Duplicate vendor check',duplicate?'failed':'passed',duplicate?'A vendor with the same tax ID or email already exists':'No matching vendor found','POSSIBLE_DUPLICATE','critical','taxId');
 const critical=issues.some(i=>i.severity==='critical');
 const warnings=issues.length>0;
 const passed=checks.filter(c=>c.status==='passed').length;
 const score=Math.round(passed/checks.length*100);
 const status=critical?'rejected':warnings?'pending':'approved';
 return {checks,issues,score,status,riskLevel:critical?'high':warnings?'medium':'low'};
}
export const requiredDocumentTypes=requiredDocs;