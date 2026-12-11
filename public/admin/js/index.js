import { fetchallindex, delsump, clearsump, upsump, addsump, addfarm, TREND_TEXT, TREND_COLOR } from "../../database/api.js";

const continner = document.querySelector('.cont').innerHTML;
let allsump,allfarm,allfarmp,allfood,allspc;
let nowfarm = 0;
let nowfarmname;
let nowinp = {
    food:0,
    farmp:0,
    spc:0
}
let inpname = {
    food:allfood,
    farmp:allfarmp,
    spc:allspc
}
let filter = {
    size:['',''],
    farmp:'',
    food:'',
    spc:'',
    trend:''

}
function createsump(ac){
    let sumpinner;
    if(ac==0){
        sumpinner=`
                <div class="gridcont">
                    <div class="name">บ่อ...</div>
                    <div class="size">
                        <div>ไซส์ปัจจุบัน :</div>
                        <div id="size">...</div>
                    </div>
                    <div class="trend">
                        <div>แนวโน้มการเจริญเติบโต :</div>
                        <div id="trend">...</div>
                    </div>
                    <div class="pH">
                        <div>pH :</div>
                        <div id="pH">...</div>
                    </div>


                    <div class="del" style="justify-self: end;margin-right: 10px;align-self: center;height: max-content;color: rgb(248, 23, 23);">ลบบ่อ</div>
                </div>
            
        `;
    }
    if(ac==1){
        sumpinner=`
                <div class="alert"></div>
                <div class="gridcont">
                    <div class="name">บ่อ...</div>
                    <svg fill="#0c8814" version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="-22 -22 264.00 264.00" xml:space="preserve" stroke="#0c8814"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round" stroke="#8bc34a" stroke-width="3.5200000000000005"> <g> <path d="M110,0C49.346,0,0,49.346,0,110s49.346,110,110,110s110-49.346,110-110S170.654,0,110,0z M110,210 c-55.14,0-100-44.86-100-100S54.86,10,110,10s100,44.86,100,100S165.14,210,110,210z"></path> <path d="M110,19.5c-49.902,0-90.5,40.598-90.5,90.5s40.598,90.5,90.5,90.5s90.5-40.598,90.5-90.5S159.902,19.5,110,19.5z M110,197.5c-48.248,0-87.5-39.252-87.5-87.5S61.752,22.5,110,22.5s87.5,39.252,87.5,87.5S158.248,197.5,110,197.5z"></path> <path d="M147.623,86.373c0-15.321-11.914-27.902-26.962-28.989v12.06c8.419,1.046,14.962,8.232,14.962,16.929 s-6.542,15.883-14.962,16.929v12.29c8.419,1.046,14.962,8.232,14.962,16.929s-6.542,15.883-14.962,16.929v12.06 c15.048-1.087,26.962-13.668,26.962-28.989c0-9.391-4.475-17.755-11.404-23.074C143.148,104.128,147.623,95.764,147.623,86.373z"></path> <polygon points="104.661,149.595 95.699,149.595 95.699,115.447 104.661,115.447 104.661,103.447 95.699,103.447 95.699,69.299 104.661,69.299 104.661,57.299 83.699,57.299 83.699,161.595 104.661,161.595 "></polygon> <rect x="107.661" y="50.564" width="10" height="118.871"></rect> </g> </g><g id="SVGRepo_iconCarrier"> <g> <path d="M110,0C49.346,0,0,49.346,0,110s49.346,110,110,110s110-49.346,110-110S170.654,0,110,0z M110,210 c-55.14,0-100-44.86-100-100S54.86,10,110,10s100,44.86,100,100S165.14,210,110,210z"></path> <path d="M110,19.5c-49.902,0-90.5,40.598-90.5,90.5s40.598,90.5,90.5,90.5s90.5-40.598,90.5-90.5S159.902,19.5,110,19.5z M110,197.5c-48.248,0-87.5-39.252-87.5-87.5S61.752,22.5,110,22.5s87.5,39.252,87.5,87.5S158.248,197.5,110,197.5z"></path> <path d="M147.623,86.373c0-15.321-11.914-27.902-26.962-28.989v12.06c8.419,1.046,14.962,8.232,14.962,16.929 s-6.542,15.883-14.962,16.929v12.29c8.419,1.046,14.962,8.232,14.962,16.929s-6.542,15.883-14.962,16.929v12.06 c15.048-1.087,26.962-13.668,26.962-28.989c0-9.391-4.475-17.755-11.404-23.074C143.148,104.128,147.623,95.764,147.623,86.373z"></path> <polygon points="104.661,149.595 95.699,149.595 95.699,115.447 104.661,115.447 104.661,103.447 95.699,103.447 95.699,69.299 104.661,69.299 104.661,57.299 83.699,57.299 83.699,161.595 104.661,161.595 "></polygon> <rect x="107.661" y="50.564" width="10" height="118.871"></rect> </g> </g></svg>
                    <div class="size">
                        <div>current ไซส์ปัจจุบัน :</div>
                        <div id="size">...</div>
                    </div>
                    <div class="trend">
                        <div>แนวโน้มการเจริญเติบโต :</div>
                        <div id="trend">...</div>
                    </div>
                    <div class="pH">
                        <div>pH :</div>
                        <div id="pH">...</div>
                    </div>
                    <div class="see"  style="justify-self: start;margin-left: 10px;align-self: center;height: max-content; color: rgb(4, 108, 212);text-decoration: underline;">ล้างบ่อ</div>
                    <div class="del" style="justify-self: end;margin-right: 10px;align-self: center;height: max-content;color: rgb(248, 23, 23);">ลบบ่อ</div>
                </div>
            
        `;
        
    }
    if(ac==3){
        sumpinner=`
                <div class="alert"></div>
                <div class="gridcont">
                    <div class="name">บ่อ...</div>
                    <svg class="shrimp" size="20" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" aria-hidden="true" role="img" class="iconify iconify--twemoji" preserveAspectRatio="xMidYMid meet" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><path fill="#BE1931" d="M4.458 7.429c-4.53.32-4.775-5.511 3.801-4.738c8.576.773 17.964 3.4 20.218 1.789c1.789-1.279 1.416-3.608.966-4.078c-.45-.469-1.132-.045-.787.682c.344.728-.062 2.678-2.262 2.875c-2.199.197-10.4-1.352-15.575-2.081C5.534 1.136 1.287 1.504.364 4.46c-.919 2.947 1.944 3.873 3.458 4.017c1.514.143.636-1.048.636-1.048z"></path><path fill="#DD2E44" d="M6.083 6.708c-4.542 0-4.375-5.833 4.125-4.458S27.887 6.907 30.25 5.458c1.875-1.15 1.666-3.5 1.25-4s-1.125-.125-.833.625s-.25 2.667-2.458 2.708c-2.208.043-10.279-2.08-15.39-3.171C7.6.506 3.337.575 2.208 3.458c-1.125 2.875 1.667 4 3.167 4.25s.708-1 .708-1z"></path><path fill="#DD2E44" d="M33.378 13.246c-2.541-3.928-6.765-6.629-11.255-7.484C14.806 4.369 4.812 4.938 2 9c-.562.812-.478 4.671 3 6c1.763.674 6.542-.162 9.841-.462l-.22 1.737a1 1 0 0 0 1.984.252l.264-2.082c.796.02 1.572.1 2.336.232l-.599 1.959a1 1 0 0 0 1.912.585l.638-2.088c.742.223 1.479.5 2.219.826l-1.043 1.695a1 1 0 0 0 1.703 1.048l1.14-1.854c.088.047.174.089.262.138c2.808 1.558 4.526 5.937 4.454 7.555c-.036.812.169 1.406.608 1.771c.792.652 2.078.343 3.018.117c.318-.077.647-.156.799-.153l.302-.992l.098-.285c1.981-5.772.366-9.121-1.338-11.753z"></path><path fill="#BE1931" d="M22.193 8.503c-.609 1.144.135.936 1.025.066c.596-.583 1.541-1.218 2.541-1.671a17.51 17.51 0 0 0-1.714-.641c-.785.756-1.522 1.628-1.852 2.246zm5.981 3.096c1.271-.63 2.827-.215 4.356.481a16.74 16.74 0 0 0-2.296-2.389c-.717.044-1.431.26-2.034.703c-1.005.737-2.215 2.288-.026 1.205zm3.863 3.908c-1.196.349-2.864 1.392-.438 1.124c1.411-.156 2.731.768 3.93 1.947a10.78 10.78 0 0 0-.782-2.82c-.832-.37-1.791-.519-2.71-.251zm2.44 8.633c-.402-.205-2.004 1.771-3.686-.738c-.003-.005-.008-.005-.011-.01c-.076-1.172-.625-6.221-5.888-8.991a13.55 13.55 0 0 0-1.837-.8a17.274 17.274 0 0 0-2.827-.713a21.437 21.437 0 0 0-1.686-.221c-.103-.009-.209-.011-.313-.019a23.302 23.302 0 0 0-3.025-.003c-.665.039-1.333.097-1.998.168c-3.97.423-7.844 1.242-10.491.452c.506.706 1.24 1.336 2.285 1.735c1.491.569 5.137.06 8.222-.292l.002.228a1 1 0 0 0 2-.018l-.004-.411a16.19 16.19 0 0 1 1.589-.066c.33.007.656.028.98.055l-.097.406a1 1 0 1 0 1.946.463l.137-.577c.788.165 1.566.386 2.342.667l-.265.525a1.003 1.003 0 0 0 .441 1.344a1.003 1.003 0 0 0 1.345-.441l.327-.648c.488.232.977.477 1.472.752c2.792 1.55 4.506 5.887 4.453 7.526a2.095 2.095 0 0 0-.03.387c.01.508-.112 1.094-.365 1.743c-.511 1.316-1.538 2.8-2.619 3.779c-.416.379-.718.801-.895 1.254c-.32.829-.167 1.685.385 2.131c.107.087.224.151.346.197c3.333-3.019 2.071-1.367 2.898 1.117c.332.61.822.757 1.065.789c.706.091 1.403-.398 1.779-1.249l.049-.118c.564-1.452 2.175-8.657 2.328-9.716a.66.66 0 0 0-.354-.687z"></path><path fill="#292F33" d="M26.714 34.003c.39.147.839.092 1.244-.174c.538-.353.893-.405 1.033-.343c.147.064.274.35.339.762c.059.367.16.649.282.872c-.828-2.484 1.947-6.731-2.898-1.117z"></path><circle fill="#292F33" cx="7" cy="9" r="1"></circle></g></svg>
                    <div class="size">
                        <div>ไซส์ปัจจุบัน :</div>
                        <div id="size">...</div>
                    </div>
                    <div class="trend">
                        <div>แนวโน้มการเจริญเติบโต :</div>
                        <div id="trend">...</div>
                    </div>
                    <div class="pH">
                        <div>pH :</div>
                        <div id="pH">...</div>
                    </div>
                    <div class="see"  style="justify-self: start;margin-left: 10px;align-self: center;height: max-content; color: rgb(4, 108, 212);text-decoration: underline;">ล้างบ่อ</div>
                    <div class="del" style="justify-self: end;margin-right: 10px;align-self: center;height: max-content;color: rgb(248, 23, 23);">ลบบ่อ</div>
                </div>
            
        `;
    }
    
    return sumpinner;
}





function createnowfarm(){
    nowfarmname=allfarm[nowfarm]['name'];
    document.querySelector('.header h1').innerHTML='ฟาร์มกุ้ง '+(nowfarmname==='all'?'ทั้งหมด':nowfarmname);
    document.querySelector('.farm').innerHTML="";
    if(document.querySelector(".addsump .header h1")!=undefined){
        document.querySelector(".addsump .header h1").innerHTML="เพิ่มบ่อในฟาร์ม "+nowfarmname;
    }

    createallinfarm();
}


function createallinfarm(){
    if(nowfarmname=='all'){
        document.querySelector('.adds').style.display='none';
        
    }else{
        document.querySelector('.adds').style.display='';
        
    }
        
    if(allsump[nowfarmname]!=undefined){

    allsump[nowfarmname].forEach(sump=>{
            const box = document.createElement("button");
            box.classList.add('sump');
            box.id=sump['id'];
            box.style.order = sump['order'];
            if(sump['status']=='e'){
                var sumpinner=createsump(0);
            }
            else if(sump['status']=='-'){
                var sumpinner = createsump(3);
                
                box.addEventListener('click',async e=>{
                    console.log(e.target!=box.querySelector('.see')&&e.target!=box.querySelector('.del'));
                    if(e.target==box.querySelector('.see')||e.target==box.querySelector('.del')){
                        return 0;
                    }
                    window.open('seesump.html?id='+encodeURIComponent(sump.id),'_blank');});
            }else{
                var sumpinner=createsump(1);
            }
            box.innerHTML=sumpinner;      
            box.querySelector('.name').textContent="บ่อ "+sump['name'];
            if(sump['weeklytable'].length!=0){

                let thelast = sump['weeklytable'][sump['weeklytable'].length-1];
                box.querySelector('#size').innerHTML= thelast['size']+" ตัว/กก.";
                box.querySelector('.trend div').style.textAlign = "start";
                box.querySelector('#trend').innerHTML = TREND_TEXT[sump['trendKey']];
                box.querySelector('#trend').style.color = TREND_COLOR[sump['trendKey']];
                box.querySelector('#pH').innerHTML= thelast['pH'];
                

            
            }
            box.addEventListener('click',async (e)=>{
                let target = e.target;
                if(e.target.classList[0]=='del'){
                    const body = document.querySelector('body');
                    const popup = document.createElement('div');
                    popup.classList.add('popup');
                    popup.addEventListener('click',e=>{
                        if(e.target.classList[0]=='popup'){
                            e.target.remove();
                        }
                    });
                    popup.innerHTML =` 
                    <div class="cont">
                        <div class="header header"><h1>คุณต้องการลบบ่อ ... ?</h1></div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr;gap: 10px;margin-top: 2rem;height: 2.5rem;">
                            <button class="yesbt">ตกลง</button>
                            <button class="nobt">ยกเลิก</button>
                        </div>
                    </div>
                `;
                    body.append(popup);
                    popup.querySelector('.header h1').innerHTML=`คุณต้องการลบบ่อ ${sump['name']} ?`;
                    popup.querySelector('.yesbt').addEventListener('click',async e=>{
                        document.querySelector(".loading").style.display="flex";

                        await delsump(sump['id']);
                        document.querySelector('.cont').innerHTML=continner;
                        main();
                        popup.click();
                    });
                    popup.querySelector('.nobt').addEventListener('click',async e=>{
                        popup.click();
                    });
                    
                }
                else if(e.target.classList[0]=='see'){
                    const body = document.querySelector('body');
                    const popup = document.createElement('div');
                    popup.classList.add('popup');
                    popup.addEventListener('click',e=>{
                        if(e.target.classList[0]=='popup'){
                            e.target.remove();
                        }
                    });
                    popup.innerHTML =` 
                    <div class="cont">
                        <div class="header header1"><h1>คุณต้องการล้างบ่อ ... ?</h1></div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr;gap: 10px;margin-top: 2rem;height: 2.5rem;">
                            <button class="yesbt">ตกลง</button>
                            <button class="nobt">ยกเลิก</button>
                        </div>
                    </div>
                `;
                    body.append(popup);
                    popup.querySelector('.header h1').innerHTML=`คุณต้องการล้างบ่อ ${sump['name']} ?`;
                    popup.querySelector('.yesbt').addEventListener('click',async e=>{
                        await clearsump(sump['id']);
                        document.querySelector('.cont').innerHTML=continner;
                        main();
                        popup.click();
                    });
                    popup.querySelector('.nobt').addEventListener('click',async e=>{
                        popup.click();
                    });
                    
                }else{
                    if(sump['status']=='e'){
                        const body = document.querySelector('body');

                        const popup = document.createElement('div');
                        popup.classList.add('popup');
                        popup.addEventListener('click',e=>{
                            if(e.target.classList[0]=='popup'){
                                e.target.remove();
                            }
                        });
                        popup.innerHTML=`
                        <div class="cont addsump">
                            <div class="header header1">
                                <h1>เพิ่มกุ้งในฟาร์ม ... บ่อ ...</h1>
                            </div>
                            <div class="form">
                                <div class="select farmp">
                                    <div class="inpl">ฟาร์มเพาะ</div>
                                    <div class="header inp">
                                        <button class="left"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" transform="matrix(-1, 0, 0, 1, 0, 0)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M6 12H18M18 12L13 7M18 12L13 17" stroke="#bdbdbd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg></button>
                                        <div><input type="text" class="hinp"></div>
                                        <button class="right"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M6 12H18M18 12L13 7M18 12L13 17" stroke="#bdbdbd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg></button>
                                    </div>
                                </div>
                                <div class="inpbox let">
                                    <div class="inpl">ปล่อย</div>
                                    <input type="number">
                                    <div class="inpl" style="justify-self: center;">ตัว</div>
                                </div>
                                
                                <div class="select spc">
                                    <div class="inpl">ชนิด</div>
                                    <div class="header inp">
                                        <button class="left"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" transform="matrix(-1, 0, 0, 1, 0, 0)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M6 12H18M18 12L13 7M18 12L13 17" stroke="#bdbdbd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg></button>
                                        <div><input type="text" class="hinp"></div>
                                        <button class="right"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M6 12H18M18 12L13 7M18 12L13 17" stroke="#bdbdbd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg></button>
                                    </div>
                                </div>
                                <div class="select food">
                                    <div class="inpl">อาหาร</div>
                                    <div class="header inp">
                                        <button class="left"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" transform="matrix(-1, 0, 0, 1, 0, 0)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M6 12H18M18 12L13 7M18 12L13 17" stroke="#bdbdbd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg></button>
                                        <div><input type="text" class="hinp"></div>
                                        <button class="right"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M6 12H18M18 12L13 7M18 12L13 17" stroke="#bdbdbd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg></button>
                                    </div>
                                </div>
                                
                            </div>
                            <button class="submit">บันทึก</button>
                        </div>`;
                        body.append(popup);
                        popup.querySelector('.header h1').innerHTML =  `เพิ่มกุ้งในฟาร์ม ${nowfarmname} บ่อ ${sump['name']}`;
                        [...popup.querySelectorAll('.header button')].forEach(element=>{
   
                            const pat = element.querySelector('path');
                            element.addEventListener('mouseover',e=>{
                                pat.setAttribute('stroke','#000');
                            });
                            element.addEventListener('mouseout',e=>{
                                pat.setAttribute('stroke','#bdbdbd');
                            });
                            
                            
                            let thetitle;
                            let header = element.parentNode;
                            for(const key in nowinp){
                                if(key==header.parentNode.classList[1]){
                                    thetitle=key;
                                }
                            }
                    
                            popup.querySelector('.'+thetitle+' input').value=inpname[thetitle][nowinp[thetitle]]['name'];
                            if(inpname[thetitle][nowinp[thetitle]]['name']==undefined){
                                popup.querySelector('.'+thetitle+' input').value=inpname[thetitle][nowinp[thetitle]]['food'];
                            }
                            
                            if(element.classList[0]=='right'){
                                element.addEventListener('click',e=>{
                                    if(nowinp[thetitle]>=inpname[thetitle].length-1){
                                        nowinp[thetitle]=0;
                                    }else{
                                        nowinp[thetitle]++;
                    
                                    }
                                    
                                    popup.querySelector('.'+thetitle+' input').value=inpname[thetitle][nowinp[thetitle]]['name'];
                                    if(inpname[thetitle][nowinp[thetitle]]['name']==undefined){
                                        popup.querySelector('.'+thetitle+' input').value=inpname[thetitle][nowinp[thetitle]]['food'];
                                    }
                                    
                                });
                            }
                            if(element.classList[0]=='left'){
                                element.addEventListener('click',e=>{
                                    if(nowinp[thetitle]<=0){
                                        nowinp[thetitle]=inpname[thetitle].length-1;
                                    }else{
                                        nowinp[thetitle]--;
                                    }
                                    popup.querySelector('.'+thetitle+' input').value=inpname[thetitle][nowinp[thetitle]]['name'] ?? inpname[thetitle][nowinp[thetitle]]['food'];
                        
                                });
                            }
                            
                            
                        });
                        popup.querySelector('.submit').addEventListener('click',async e=>{
                            
                            const form = {};
                            const allinp = [...popup.querySelectorAll('.inpbox input')];
                            let inpdata = {'farm':allfarm[nowfarm]['id'],'id':sump['id'],'area':sump['area']};
                            for(const key in nowinp){
                                inpdata[key]=inpname[key][nowinp[key]]['id'];
                            }
                            allinp.forEach(Inp=>{
                                let target=Inp;
                                while(true){
                                    if((target.classList[0]=='inpbox')){
                                        break;
                                    }else{
                                        target=target.parentNode;
                                    }
                                }
                                inpdata[target.classList[1]]=Inp.value;
                            });
                    
                            for(const key in inpdata){
                                console.log(key);
                                form[key]=inpdata[key];
                            }
                            if(!(Number(form['let'])>0)){alert('กรุณากรอกจำนวนกุ้งที่ปล่อย');return;}
                            await upsump(form['id'],form['farmp'],form['food'],form['let'],form['spc']);
                            document.querySelector('.popup').remove();
                            document.querySelector('.cont').innerHTML=continner;
                            main();
                        });
                    
                    }
                    
                }

                


            });

            document.querySelector('.farm').append(box);
            
        });
    }
    src([...document.querySelectorAll('.sump')]);

}

async function main(){
    let dataout;
    document.querySelector(".loading").style.display="flex";
    
    dataout = await fetchallindex();
    // trend for every pond (not only the farm on screen) so the filter works in every view
    for(const sump of dataout['allsump']['all']){
        sump['trend'] = TREND_TEXT[sump['trendKey']];
    }
    allfarm = dataout['allfarm'];
    allfarm[allfarm.length]={name:'all',id:'all'};
    allfarmp=dataout['allfarmp'];
    allsump=dataout['allsump'];
    allspc = dataout['allspc'];
    allfood=dataout['allfood'];
    inpname = {
        food:allfood,
        farmp:allfarmp,
        spc:allspc
    }
    createnowfarm();
    [...document.querySelectorAll('.header button')].forEach(element=>{
        const pat = element.querySelector('path');
        element.addEventListener('mouseover',e=>{
            pat.setAttribute('stroke','#000');
        });
        element.addEventListener('mouseout',e=>{
            pat.setAttribute('stroke','#bdbdbd');
        });
        if(element.parentNode.classList[1]!='inp'){
            if(element.classList[0]=='right'){
                element.addEventListener('click',e=>{
                    if(nowfarm>=allfarm.length-1){
                        nowfarm=0;
                        createnowfarm();
                        return 0;
                    }
                    nowfarm++;
                    createnowfarm();
                });
            }
            if(element.classList[0]=='left'){
                element.addEventListener('click',e=>{
                    if(nowfarm<=0){
                        nowfarm=allfarm.length-1;
                        createnowfarm();
        
                        return 0;
                    }
                    nowfarm--;
        
                    createnowfarm();
                });
            }
        }
        
        
    });
    filterpop(dataout);
    document.querySelector('.filter').addEventListener('click',e=>{
        document.querySelector('.popup').style.display='';
    });
    document.querySelector('.addfarm').addEventListener('click',e=>{
        console.log(1);
        const popup = document.createElement('div');
        popup.classList.add('popup');
        popup.innerHTML = `<div class="cont">
                <div class="header" style="width: 100%;justify-content: center;">
                    <h1>เพิ่มฟาร์ม</h1>
                </div>
                <div class="form">
                    <div class="inpbox name" style="grid-template-columns: 1fr 5fr;width: 100%;">
                        <div class="inpl">ชื่อฟาร์ม</div>
                        <input type="text">
                    </div>
                    
                
                </div>
                <button class="submit">บันทึก</button>
            </div>`;
        popup.addEventListener('click',e=>{
            if(e.target==popup){
                popup.remove();
            }
        });
        popup.querySelector('.submit').addEventListener('click',async e=>{
            const value = popup.querySelector('input').value;
            if(value!=''){
                document.querySelector(".loading").style.display="flex";

                await addfarm(value);
                popup.click();
                document.querySelector('.cont').innerHTML=continner;
                main();
            }
        });
        document.querySelector('body').append(popup);
        
    });
    document.querySelector(".loading").style.display="none";

}
main();
document.querySelector('.adds').addEventListener('click',e=>{
    const body = document.querySelector('body');

    const popup = document.createElement('div');
    popup.classList.add('popup');
    popup.addEventListener('click',e=>{
        if(e.target.classList[0]=='popup'){
            e.target.remove();
        }
    });
    popup.innerHTML=`
    <div class="cont addsump">
        <div class="header">
            <button class="left"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" transform="matrix(-1, 0, 0, 1, 0, 0)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M6 12H18M18 12L13 7M18 12L13 17" stroke="#bdbdbd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg></button>
            <h1>เพิ่มบ่อในฟาร์ม ...</h1>
            <button class="right"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M6 12H18M18 12L13 7M18 12L13 17" stroke="#bdbdbd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg></button>
        </div>
        <div class="form">
            <div class="inpbox name">
                <div class="inpl">ชื่อบ่อ</div>
                <input type="text">
            </div>
            
            <div class="inpbox area">
                <div class="inpl">พื้นที่</div>
                <input type="number">
                <div class="inpl" style="justify-self: center;">ไร่</div>
            </div>
            
        </div>
        <button class="submit">บันทึก</button>
    </div>`;
    popup.querySelector('.header h1').textContent="เพิ่มบ่อในฟาร์ม "+nowfarmname;
    [...popup.querySelectorAll('.header button')].forEach(element=>{
   
        const pat = element.querySelector('path');
        element.addEventListener('mouseover',e=>{
            pat.setAttribute('stroke','#000');
        });
        element.addEventListener('mouseout',e=>{
            pat.setAttribute('stroke','#bdbdbd');
        });
        if(element.parentNode.classList[1]!='inp'){
            if(element.classList[0]=='right'){
                element.addEventListener('click',e=>{
                    if(nowfarm>=allfarm.length-1){
                        nowfarm=0;
                        createnowfarm();
                        return 0;
                    }
                    nowfarm++;
                    createnowfarm();
                });
            }
            if(element.classList[0]=='left'){
                element.addEventListener('click',e=>{
                    if(nowfarm<=0){
                        nowfarm=allfarm.length-1;
                        createnowfarm();
        
                        return 0;
                    }
                    nowfarm--;
                    console.log(nowfarm);
        
                    createnowfarm();
                });
            }
        }
        
    });
    popup.querySelector('.submit').addEventListener('click',async e=>{
        const form = {};

        const allinp = [...popup.querySelectorAll('.inpbox input')];
        let inpdata = {'farm':allfarm[nowfarm]['id']};
        for(const key in nowinp){
            inpdata[key]=inpname[key][nowinp[key]]['id'];
        }
        allinp.forEach(Inp=>{
            let target=Inp;
            while(true){
                if((target.classList[0]=='inpbox')){
                    break;
                }else{
                    target=target.parentNode;
                }
            }
            inpdata[target.classList[1]]=Inp.value;
        });

        for(const key in inpdata){
            console.log(key);
            form[key]=inpdata[key];
        }
        if(!form['name']){alert('กรุณากรอกชื่อบ่อ');return;}
        document.querySelector(".loading").style.display="flex";
        await addsump(form['area'],form['farm'],form['name']);
        document.querySelector('.popup').remove();
        document.querySelector('.cont').innerHTML=continner;
        main();
    });

    body.append(popup);
});



function src(all){
    console.log(filter);
    all.forEach(ele=>{
        ele.style.display='';
       const id = ele.id;
       
       for(const sump of allsump['all']){
        if(id == sump.id){
            
            for(const key in filter){
                if(key=='size'){
                    continue;
                }
                if(filter[key]==''){
                    continue;
                }
                console.log([sump[key],filter[key]]);
                if(sump[key]!=filter[key]){
                    ele.style.display='none';
                }
            }
            if(filter['size'][0]!=''||filter['size'][1]!=''){
                if(sump['weeklytable'].length==0){
                    ele.style.display='none';
                }else{
                    if(filter['size'][0]!=''&&filter['size'][1]!=''){
                        if((sump['weeklytable'][sump['weeklytable'].length-1]['size']>parseInt(filter['size'][1])||sump['weeklytable'][sump['weeklytable'].length-1]['size']<parseInt(filter['size'][0]))){
                            ele.style.display='none';
            
                        }
                    }else if(filter['size'][0]!=''){
                        if((sump['weeklytable'][sump['weeklytable'].length-1]['size']<parseInt(filter['size'][0]))){
                            ele.style.display='none';
            
                        }
                    }
                    else{
                        if((sump['weeklytable'][sump['weeklytable'].length-1]['size']>parseInt(filter['size'][1]))){
                            ele.style.display='none';
            
                        }
                    }
                }
            }
           
            
            
        }
       }
    });
}

function filterpop(dataout){
    const heads = ['ฟาร์มเพาะเลี้ยง','อาหาร','ชนิดของกุ้ง'];
    const headsclass = ['farmp','food','spc'];
    
    const popup = document.createElement('div');
    popup.classList.add('popup');
    popup.style.display='none';
    popup.innerHTML=`<div class="contpo">
            <h1 style="text-align: center;">ช่วงของไซส์</h1>
            <div style="display: flex;justify-content:space-between;max-width: 30rem;width: 100%;height: 4rem;margin: 0.5rem auto;">
                <input type="number" class="filn">

                <h1 style="font-size: 18pt;height:max-content;"> < </h1>

                <h1 style="font-size: 18pt;height:max-content;">ไซส์</h1>
                
                <h1 style="font-size: 18pt;height:max-content;"><</h1>

                <input type="number" class="filn">

            </div>
            <div>
                <h1 style="font-size: 18pt;margin-bottom: 0.5rem;">แนวโน้มการเติบโต</h1>
                <div class="catbox" style="    width: 100%;
    height: max-content;
    display: flex;
    flex-wrap: wrap;
    gap: 15px;">
                    <div class="cat">
                        <div>กุ้งกำลังเติบโตตามปกติ! 😚</div>
                    </div>
                    <div class="cat">
                        <div>กุ้งมีไซส์ที่เท่าเดิม! 😑</div>
                    </div><div style="width:20px"></div>
                    <div class="cat">
                        <div>กุ้งมีไซส์ที่ลดลง! 😰</div>
                    </div>
                </div>
            </div>
            
            
        </div>`;
    document.querySelector('body').append(popup);
    [...popup.querySelectorAll(".cat")].forEach(element => {
        
        element.addEventListener("click",e=>{
            element.parentNode.querySelectorAll(".cat").forEach(e=>{
                e.style.border="";
            })
            console.log(1);
            element.style.border="3px solid black";
            filter.trend = element.querySelector("div").innerHTML;
            src([...document.querySelectorAll('.sump')]);
        });
    });
    const inp = [...document.querySelectorAll('.filn')];
    inp[0].addEventListener('input',e=>{
        inp[1].min = inp[0].value;
        filter['size'][0]=inp[0].value;
        src([...document.querySelectorAll('.sump')]);

    });
    inp[1].addEventListener('input',e=>{
        inp[0].min = inp[1].value;
        filter['size'][1]=inp[1].value;
        src([...document.querySelectorAll('.sump')]);

    });
    const cont =popup.querySelector('.contpo');
    for(const head of heads){
        const box = document.createElement('div');
        box.classList.add('theorder');
        box.classList.add(headsclass[heads.indexOf(head)]);

        box.innerHTML = `<h1 style="font-size: 18pt;margin-bottom: 0.5rem;">${head}</h1>
        <div class="catbox" style="">
                </div>`;
        const catbox = box.querySelector('.catbox');
        cont.append(box);

        for( const data of dataout['all'+headsclass[heads.indexOf(head)]]){
            const box = document.createElement('div');
            box.classList.add('cat');
            box.id = data['id']

            if(headsclass[heads.indexOf(head)]=='food'){
                box.innerHTML=`<div>${data['food']}</div>`;
            }else{
                box.innerHTML=`<div>${data['name']}</div>`;

            }
            catbox.append(box);
            box.addEventListener('click',e=>{
                [...catbox.querySelectorAll('.cat')].forEach(ele=>{
                    ele.style='';
                });
                box.style.border = '3px solid black'
                filter[headsclass[heads.indexOf(head)]]=box.id;
                src([...document.querySelectorAll('.sump')]);
                
            });
        }
    }
    popup.addEventListener('click',e=>{
        if(e.target.classList[0]=='popup'){
            popup.style.display='none';
        }
    });
    const rebtn = document.createElement('div');
    rebtn.classList.add('rebtn');
    rebtn.innerHTML='รีเซ็ท';
    rebtn.addEventListener('click',e=>{
        [...popup.querySelectorAll('.cat')].forEach(ele=>{
            ele.style='';
        });
        filter = {
            size:['',''],
            farmp:'',
            food:'',
            spc:'',
            trend:''
        
        }
        inp[1].min='';
        inp[1].value='';
        inp[0].max='';
        inp[0].value='';
        src([...document.querySelectorAll('.sump')]);

    }); 
    cont.append(rebtn);
}