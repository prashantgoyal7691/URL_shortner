const fetchShortenURL = async() => {
    const responce = await fetch("/links");
    const links = await responce.json();
    console.log("links : ",links);

    const list = document.getElementById('shortened-urls');
    list.innerHTML = "";
    for(const [shortCode,url] of Object.entries(links)){
        const li = document.createElement('li');
        let displayURL = url;
        if(displayURL.length>20){
            displayURL = `${displayURL.slice(0,30)}...`
        }
        li.innerHTML = `<a href = "/${shortCode}" target = "_blank">${window.location.origin}/${shortCode}</a>-${displayURL}`;
        list.appendChild(li);
    }
}
document.getElementById("show-all-btn")
    .addEventListener('click', () => {
        fetchShortenURL(); // Display all saved URLs
});

document.getElementById("shorten-form")
        .addEventListener('submit',async(event)=>{
            event.preventDefault();
            const formdata = new FormData(event.target);
            console.log(formdata);
            const url = formdata.get("url").trim();
            const shortCode = formdata.get('shortCode');
            // console.log(url,shortCode);

            try{
                const responce = await fetch('/shorten',{
                    method : 'POST',
                    headers : {'Content-type' : 'application/json'},
                    body : JSON.stringify({url,shortCode})
                });
                if(responce.ok){
                    alert('form submitted successfully');
                    event.target.reset();
                }else{
                    const errorMessage = await responce.text();
                    alert(errorMessage);
                }
            }catch(error){
                console.log(error);                
            }
        });

