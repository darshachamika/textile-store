const youth=['4Y','6Y','8Y','10Y','12Y']
const pants=['28','30','32','34','36']
const sets=[
 ['mens','Men',[
 ['Jade Linen Shirt','Green','Shirts',4800],
 ['Arun Cotton Kurta','Cream','Kurtas',5950],
 ['Dusk Crew Tee','Rust','T-shirts',2490],
 ['Fort Tailored Suit','Charcoal','Suits',19950],
 ['Bay Resort Shirt','Navy','Shirts',4250],
 ['Sand Bomber Jacket','Beige','Jackets',8900],
 ['Coast Straight Jeans','Blue','Jeans',6350,pants],
 ['Jet Chino Shorts','Black','Shorts',3480,pants],
 ['Field Cargo Trousers','Olive','Trousers',4980,pants]]],
 ['junior','Kids',[
 ['Mint Puff Dress','Mint','Dresses',2990],
 ['Dot Sundress','Red','Dresses',2490],
 ['Marigold Frock','Yellow','Dresses',2790],
 ['Lilac Party Dress','Lavender','Dresses',3990],
 ['Junior Polo','Navy','Polos',2190],
 ['Sunday Linen Shirt','White','Shirts',2690],
 ['Denim Overalls','Blue','Overalls',3590,['2Y','3Y','4Y']],
 ['Peach Girls Saree Set','Peach','Sarees',4990],
 ['Lagoon Girls Saree Set','Turquoise','Sarees',5250]]],
 ['sarees','Women',[
 ['Nila Silk Saree','Emerald','Sarees',11950],
 ['Rosewater Saree','Pink','Sarees',7850],
 ['Midnight Border Saree','Navy','Sarees',9450],
 ['Pearl Bridal Saree','Ivory','Sarees',18950],
 ['Garnet Silk Saree','Burgundy','Sarees',12950],
 ['Orchid Cotton Saree','Purple','Sarees',6200],
 ['Saffron Batik Saree','Yellow','Sarees',7490],
 ['Reef Printed Saree','Teal','Sarees',6950],
 ['Nocturne Saree','Black','Sarees',10950]]],
 ['garden','Kids',[
  ['Sky Gingham Dress','Sky Blue','Dresses',2790],
  ['Petal Tulle Dress','Blush Pink','Dresses',3890],
  ['Cornflower Garden Dress','Ivory','Dresses',3190],
  ['Meadow Tiered Dress','Sage','Dresses',2990],
  ['Lilac Daisy Dress','Lilac','Dresses',2850],
  ['Harbour Sailor Dress','Navy','Dresses',3290],
  ['Peach Orchard Dress','Peach','Dresses',2950],
  ['Lemon Grove Sundress','Yellow','Dresses',2590],
  ['Pearl Ribbon Dress','White','Dresses',3690]]],
 ['festival','Kids',[
  ['Island Bloom Dress','Turquoise','Dresses',2890],
  ['Ruby Holiday Dress','Red','Dresses',3990],
  ['Bluebell Dot Dress','Powder Blue','Dresses',2690],
  ['Mint Blossom Dress','Mint','Dresses',3350],
  ['Candy Stripe Dress','Pink','Dresses',2490],
  ['Cherry Picnic Dress','Cream','Dresses',2790],
  ['Violet Bow Dress','Purple','Dresses',3790],
  ['Indigo Button Dress','Blue','Dresses',3450],
  ['Coral Pleat Dress','Coral','Dresses',3150]]],
 ['jewel','Kids',[
  ['Tangerine Daisy Dress','Orange','Dresses',2750],
  ['Emerald Party Dress','Green','Dresses',3950]]]
]
export const additions=sets.flatMap(([sheet,dept,rows])=>rows.map(([name,color,type,price,sizes],tile)=>({
 sku:sheet.toUpperCase()+'-00'+(tile+1),sheet,dept,name,color,type,tile,active:true,currency:'LKR',priceMinor:price*100,
 sizes:sizes??(dept==='Kids'?youth:dept==='Men'?['S','M','L','XL','XXL']:['One size'])
})))
export function category(item){
 if(!['Women','Men','Kids'].includes(item?.dept))return null
 if(['Trousers','Skirts','Jeans','Shorts'].includes(item.type))return 'bottoms'
 if(['Tops','Polos','Shirts','T-shirts','Jackets'].includes(item.type))return 'tops'
 return 'one-pieces'
}
