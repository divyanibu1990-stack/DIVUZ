import {PrismaClient} from '@prisma/client';import bcrypt from 'bcryptjs';
const db=new PrismaClient();
async function main(){
 const items=[
 ['sunset-sculpt-dress','Sunset Sculpt Dress','Dresses',3499,'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=900&q=85'],
 ['after-hours-set','After Hours Co-ord','Sets',4299,'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85'],
 ['soft-focus-shirt','Soft Focus Shirt','Tops',1899,'https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=900&q=85'],
 ['city-sling-bag','City Sling Bag','Accessories',2599,'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85'],
 ['everyday-form-jacket','Everyday Form Jacket','Outerwear',5199,'https://images.unsplash.com/photo-1548126032-079a0fb0099d?auto=format&fit=crop&w=900&q=85'],
 ['weekend-runner-sneaker','Weekend Runner','Shoes',3799,'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85'],
 ['the-bold-hoop','The Bold Hoop','Jewellery',999,'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85'],
 ['linen-sunday-shirt','Linen Sunday Shirt','Menswear',2299,'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=900&q=85']
 ] as const;
 for(const [slug,name,category,price,image] of items)await db.product.upsert({where:{slug},update:{},create:{slug,name,category,price,description:`${name}. A DIVUZ original, designed for expressive everyday dressing.`,image,images:[image],sizes:['XS','S','M','L','XL'],colors:['As shown'],stock:25,featured:true}});
 const phone=process.env.SEED_ADMIN_PHONE,pass=process.env.SEED_ADMIN_PASSWORD;
 if(phone&&pass){const passwordHash=await bcrypt.hash(pass,12);await db.user.upsert({where:{phone},update:{role:'ADMIN',passwordHash},create:{phone,role:'ADMIN',passwordHash}});}
}
main().finally(()=>db.$disconnect());
