import { getuser } from "../database/api.js";


const submit= document.querySelector('.submit');
submit.addEventListener('click', async ()=>{
    const username = document.querySelector('#name').value;
    const password = document.querySelector('#pass').value; 
    document.querySelector(".loading").style.display = "";
    const d = await getuser(username,password);
    document.querySelector(".loading").style.display = "none";
    if(d){
        window.location='index.html';
    }else{
        alert('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
    }
});

const inpbox = [...document.querySelectorAll('.inpbox')];
for(let i =0;i<inpbox.length;i++){
    
    inpbox[i].querySelector('.inp').addEventListener('keydown',(e)=>{
        if(e.code=='Enter'){
            if(e.target==inpbox[0].querySelector('.inp')){
                inpbox[i+1].querySelector('.inp').focus();
            }
            if(e.target==inpbox[1].querySelector('.inp')){
                document.querySelector('.submit').click();
            }
        }
    });
}