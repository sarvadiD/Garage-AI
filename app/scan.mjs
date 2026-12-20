// Recognized values are suggestions. Only the owner can move them into a quote.
export function parseInvoice(text){
 const lines=[],excluded=[]
 let total=''
 for(const raw of text.split(/[\r\n]+/)){
 const line=raw.trim().replace(/\u00a0/g,' ').replace(/ *[|¦\t]+ *| {2,}/g,'\t').replace(/\t+$/,'')
 if(!line)continue
 const match=line.match(/(?:^|\s|:)(\d+(?: \d{3})*(?:[.,]\d{1,2})?)\s*(?:грн\.?|UAH|₴|USD|EUR|€|\$)?\s*$/iu)
 const name=match?line.slice(0,match.index).trim().replace(/:$/,''):''
 const value=match?match[1].replaceAll(' ','').replace(',','.'):''
 if(!name||!/[a-zа-яіїєґ]/iu.test(name)||!value||value.length>11){excluded.push(line);continue}
 if(/^(?:всього|усього|разом|до сплати|до оплати|сума до сплати|сума до оплати|итого|всего|к оплате|grand total|total)(?:$|[\s:,(])/iu.test(name)){
 total=value
 continue
 }
 if(/^(?:№|дата|рахунок|номер|тел|покупець|клієнт|пдв|у т\.ч|знижка|vin|invoice|tax|discount|subtotal|підсумок|пробіг|ціна)/iu.test(name)||/[-−]$/.test(name)){
 excluded.push(line);continue
 }
 lines.push(name.replace(/\t+/g,' ')+(/\d$/.test(name)?'\t':' ')+value)
 }
 return {lines:lines.join('\n'),total,excluded}
}
