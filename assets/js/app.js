const cl = console.log;

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const POST_URL = `${BASE_URL}/posts`;

const postContainer = document.getElementById('postContainer');
const postForm = document.getElementById('postForm');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');
const spinner = document.getElementById('spinner');
const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');

let postsArr = [];
function snackBar(msg,icon){
    Swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
}

const createPostcards = arr => {
    postsArr = arr;
    let result = ``
    for(let i = arr.length-1; i >= 0; i--){
        result += `
                    <div class="col-md-4" id="${arr[i].id}">
                        <div class="card h-100">
                           <div class="card-header">
                                <h3>${arr[i].title}</h3>
                           </div>
                           <div class="card-body">
                                <p class="m-0">${arr[i].body}</p>
                           </div>
                           <div class="card-footer d-flex justify-content-between">
                                <button onclick = "onEdit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
                                <button onclick = "onRemove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                           </div>
                        </div>
                    </div>
                 
                 `
    }
    postContainer.innerHTML = result
}


function makeApiCall(method_name,api_url,msgBody = null, cbFun){
spinner.classList.remove('d-none')
let xhr = new XMLHttpRequest()
xhr.open(method_name, api_url, true)
xhr.send(msgBody)
xhr.onload = function(){
    if(xhr.status >= 200 && xhr.status <= 299){
        let res = JSON.parse(xhr.response)
        if(method_name === 'POST'){
            postForm.reset()
            let post = {...JSON.parse(msgBody), ...res}
            cbFun(post)
            spinner.classList.add('d-none')
            return
        }
        if(method_name === 'PATCH'){
            cbFun(JSON.parse(msgBody))
            spinner.classList.add('d-none')
            return
        }
        cbFun(res)
        spinner.classList.add('d-none')
    }else{
        snackBar(`Something went wrong!!!`, 'error')
        spinner.classList.add('d-none')
    }
}

}
makeApiCall('GET', POST_URL, null, createPostcards)
//createPostcards(postsArr)


function onPostSubmit(eve){
    eve.preventDefault()
    let POST_OBJ = {
        title : titleControl.value,
        body : bodyControl.value,
        userId : userIdControl.value
    }
    //cl(POST_OBJ)
    makeApiCall('POST', POST_URL, JSON.stringify(POST_OBJ), createSinglePostcard)
}
 function createSinglePostcard(obj){
    let col = document.createElement('div')
    col.className = 'col-md-4 mb-4'
    col.id = obj.id
    col.innerHTML = `
                      <div class="card h-100">
                           <div class="card-header">
                                <h3>${obj.title}</h3>
                           </div>
                           <div class="card-body">
                                <p class="m-0">${obj.body}</p>
                           </div>
                           <div class="card-footer d-flex justify-content-between">
                                <button onclick = "onEdit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
                                <button onclick = "onRemove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                           </div>
                        </div>
                       
                 `
    postContainer.prepend(col)
    snackBar(`The new post with id ${obj.id} is added successfully!!!`, 'success')
}
function onEdit(ele){
    let EDIT_ID = ele.closest('.col-md-4').id
    let EDIT_URL = `${BASE_URL}/posts/${EDIT_ID}`
    localStorage.setItem('EDIT_ID', EDIT_ID)
   // spinner.classList.remove('d-none')
    makeApiCall('GET', EDIT_URL, null, patchDataInForm)
    
            
}
function patchDataInForm(PostObj){
      cl(PostObj)
            titleControl.value = PostObj.title;
            bodyControl.value = PostObj.body;
            userIdControl.value = PostObj.userId;

            updatePostBtn.classList.remove('d-none')
            addPostBtn.classList.add('d-none')
            snackBar(`The data is patched successfully!!!`, 'success')
            
}


function onPostUpdate(){
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    localStorage.removeItem('EDIT_ID')
    let UPDATED_OBJ = {
        title : titleControl.value,
        body : bodyControl.value,
        userId : userIdControl.value,
        id : UPDATE_ID
    }
    cl(UPDATED_OBJ)
    let UPDATE_URL = `${BASE_URL}/posts/${UPDATE_ID}`
    makeApiCall("PATCH", UPDATE_URL, JSON.stringify(UPDATED_OBJ), updatePostCard)
    
}
function updatePostCard(obj){
    postForm.reset();
    let col = document.getElementById(obj.id)
    col.querySelector('.card-header h3').innerText = obj.title;
    col.querySelector('.card-body p').innerText = obj.body;
    updatePostBtn.classList.add('d-none')
    addPostBtn.classList.remove('d-none')
    snackBar(`The post with id ${obj.id} is updated successfully!!!`, 'success')
}
function onRemove(ele){
    Swal.fire({
        title : `Are you sure, you want to remove this post`,
        showCancelButton : true,
        confirmButtonText : `remove`,
    }).then(result => {
        cl(result)
        if(result.isConfirmed){
            let REMOVE_ID = ele.closest('.col-md-4').id
            localStorage.setItem('REMOVE_ID', REMOVE_ID)
            let REMOVE_URL = `${BASE_URL}/posts/${REMOVE_ID}`
            makeApiCall("DELETE", REMOVE_URL, null, removeCardFromUI)
        }
    })
}
function removeCardFromUI(res){
    let REMOVE_ID = localStorage.getItem('REMOVE_ID')
    document.getElementById(REMOVE_ID).remove()
    snackBar(`The post with id ${REMOVE_ID} is removed successfully!!!`, 'success')
}
postForm.addEventListener('submit', onPostSubmit)
updatePostBtn.addEventListener('click', onPostUpdate)