export const samples = [
  ["Amara Linen Dress",6950], ["Sage Button Midi",6250],
  ["Noir Satin Slip",7490], ["Lemon Wrap Dress",5890]
].map(([name,price],tile)=>({
  sku:"COAST-00"+(tile+1),name,tile,priceMinor:price*100,currency:"LKR",
  category:"one-pieces",active:true, sizes:["XS","S","M","L","XL"]
}))

