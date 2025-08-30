let selectedEmployee = {};
document.addEventListener('DOMContentLoaded', async () => {
    const response = await fetch('/api/employees?role=Сотрудник&status=true');
    const data = await response.json();
    const buttonsContainer = document.getElementById("buttons-container");
    const searchInput = document.getElementById("search-input");
    selectedEmployee = JSON.parse(localStorage.getItem('selectedEmployee')) || {};
    const buttons = [];
    function createButtons(filteredData) {
        buttonsContainer.innerHTML = ''; 
        filteredData.forEach(item => {
            const button = document.createElement("button");
            button.style.backgroundColor = 'transparent';
            button.style.borderColor = '#FF707070';
            button.style.fontFamily = 'Times New Roman';
            button.style.margin = '0.5vmax';
            button.style.borderRadius = '0.5vmax';
            button.style.textAlign = 'center';
            button.style.width = '17vmax';
            button.classList.add('employee-button');
            const roleId = item._id;
            if (selectedEmployee[roleId]) {
                button.classList.add('active');
                button.style.background = 'linen';
            }
            button.addEventListener('click', () => {
                buttons.forEach(btn => {
                    btn.classList.remove('active');
                    btn.style.background = 'transparent';
                });
                const isActive = button.classList.contains('active');
                if (!isActive) {
                    selectedEmployee = {};
                    selectedEmployee[roleId] = true;
                    button.classList.add('active');
                    button.style.background = 'linen';
                }
                localStorage.setItem('selectedEmployee', JSON.stringify(selectedEmployee));
            });
            const grid = document.createElement("div");
            grid.style.margin = "1.5vmax";
            const content = document.createElement("div");
            content.textContent = item.Surname + " " + item.Name;
            content.style.fontSize = "1.5vmax";
            grid.appendChild(content);
            const content2 = document.createElement("div");
            content2.textContent = item.Description;
            content2.style.fontSize = "1.5vmax";
            content2.style.opacity = "0.7";
            grid.appendChild(content2);
            button.appendChild(grid);
            buttonsContainer.appendChild(button);
            buttons.push(button);
        });
    }
    createButtons(data);
    searchInput.addEventListener('input', () => {
        const searchTerm = searchInput.value.toLowerCase();
        const filteredData = data.filter(item => (item.Surname + " " + item.Name).toLowerCase().includes(searchTerm));
        createButtons(filteredData);
    });
});
const selectButton = document.querySelector('.select');
selectButton.addEventListener('click', function(event) {
    let selectedEmployee = JSON.parse(localStorage.getItem('selectedEmployee')) || {};
    if(Object.keys(selectedEmployee).length > 0) {
      window.location.href = "select_date_and_time.html";
    }
    else {
      alert("Сотрудник не выбран");
    }
});
function toggleProfilePopup() {
    var popup = document.getElementById("profilePopup");
    popup.style.display = "block";
    let user = JSON.parse(localStorage.getItem('user'));
    if(user !=null){
        document.getElementById("name").innerText = `${user.Surname} ${user.Name}`;
    }
    else{
        let btnGetRole = document.getElementById('btnGetRole');
        let btnHistoryOrder = document.getElementById('btnHistoryOrder');
        let inline = document.getElementsByClassName('inline')[0];
        popup.removeChild(btnGetRole);
        popup.removeChild(btnHistoryOrder);
        popup.removeChild(inline);
    }
}
function logout() {
    document.getElementById("name").innerText = "";
    localStorage.removeItem('user');
    window.location.href = "index.html";
}

function closeModal(){
    var popup = document.getElementById("profilePopup");
    popup.style.display = "none";
}

async function getRole(){
    var popup = document.getElementById("profilePopup");
    let user = JSON.parse(localStorage.getItem('user'));
    let User = user._id;
    let Status = user.Status;
    if(user !=null){
        document.getElementById("name").innerText = `${user.Surname} ${user.Name}`;
        if (popup.style.display === "block") {
            popup.style.display = "none";
        } else {
            popup.style.display = "block";
        }
        const response = await fetch('/api/addgetrole', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({User,Status})
        });
        
    }
}
async function historyOrder(){
    window.location.href = "client_panel.html";
}