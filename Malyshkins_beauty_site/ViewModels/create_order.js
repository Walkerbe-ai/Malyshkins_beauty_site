let selectedButtonsManikur = {};
document.addEventListener('DOMContentLoaded', async () => {
    const response = await fetch('/api/data?category=Маникюр');
    const data = await response.json();
    const buttonsContainer = document.getElementById("buttons-container");
    const searchInput = document.getElementById("search-input");
    selectedButtonsManikur = JSON.parse(localStorage.getItem('selectedButtonsManikur')) || {};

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
            button.classList.add('button');
            const serviceId = item._id;
            if (selectedButtonsManikur[serviceId]) {
                button.classList.add('active');
                button.style.background = 'linen';
            }

            button.addEventListener('click', () => {
                const isActive = button.classList.contains('active');
                if (isActive) {
                    delete selectedButtonsManikur[serviceId];
                    button.classList.remove('active');
                    button.style.background = 'transparent';
                } else {
                    selectedButtonsManikur[serviceId] = true;
                    button.classList.add('active');
                    button.style.background = 'linen';
                }
                localStorage.setItem('selectedButtonsManikur', JSON.stringify(selectedButtonsManikur));
            });

            const grid = document.createElement("div");
            grid.style.margin = "0.5vmax";

            const content = document.createElement("div");
            content.textContent = item.NameService;
            content.style.fontSize = "1.5vmax";
            grid.appendChild(content);

            const time = document.createElement("div");
            time.textContent = formatTime(item.TimeService);
            time.style.color = "LightSlateGray";
            time.style.fontSize = "1.5vmax";
            grid.appendChild(time);

            const desc = document.createElement("div");
            desc.textContent = item.DescriptionService;
            desc.style.color = "#a7a3a3";
            desc.style.fontSize = "1vmax";
            grid.appendChild(desc);

            const cost = document.createElement("div");
            cost.textContent = item.CostService + "₽";
            cost.style.color = "green";
            cost.style.fontSize = "1.5vmax";
            grid.appendChild(cost);

            button.appendChild(grid);
            buttonsContainer.appendChild(button);
        });
    }

    createButtons(data);

    searchInput.addEventListener('input', () => {
        const searchTerm = searchInput.value.toLowerCase();
        const filteredData = data.filter(item => item.NameService.toLowerCase().includes(searchTerm));
        createButtons(filteredData);
    });
});
let selectedButtonsPedikur= {};
document.addEventListener('DOMContentLoaded', async () => {
    const response = await fetch('/api/data?category=Педикюр');
    const data = await response.json();
    const buttonsContainer = document.getElementById("buttons-container2");
    const searchInput = document.getElementById("search-input2");
    selectedButtonsPedikur = JSON.parse(localStorage.getItem('selectedButtonsPedikur')) || {};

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
            button.classList.add('button');
            const serviceId = item._id;
            if (selectedButtonsPedikur[serviceId]) {
                button.classList.add('active');
                button.style.background = 'linen';
            }

            button.addEventListener('click', () => {
                const isActive = button.classList.contains('active');
                if (isActive) {
                    delete selectedButtonsPedikur[serviceId];
                    button.classList.remove('active');
                    button.style.background = 'transparent';
                } else {
                    selectedButtonsPedikur[serviceId] = true;
                    button.classList.add('active');
                    button.style.background = 'linen';
                }
                localStorage.setItem('selectedButtonsPedikur', JSON.stringify(selectedButtonsPedikur));
            });

            const grid = document.createElement("div");
            grid.style.margin = "0.5vmax";

            const content = document.createElement("div");
            content.textContent = item.NameService;
            content.style.fontSize = "1.5vmax";
            grid.appendChild(content);

            const time = document.createElement("div");
            time.textContent = formatTime(item.TimeService);
            time.style.color = "LightSlateGray";
            time.style.fontSize = "1.5vmax";
            grid.appendChild(time);

            const desc = document.createElement("div");
            desc.textContent = item.DescriptionService;
            desc.style.color = "#a7a3a3";
            desc.style.fontSize = "1vmax";
            grid.appendChild(desc);

            const cost = document.createElement("div");
            cost.textContent = item.CostService + "₽";
            cost.style.color = "green";
            cost.style.fontSize = "1.5vmax";
            grid.appendChild(cost);

            button.appendChild(grid);
            buttonsContainer.appendChild(button);
        });
    }

    createButtons(data);

    searchInput.addEventListener('input', () => {
        const searchTerm = searchInput.value.toLowerCase();
        const filteredData = data.filter(item => item.NameService.toLowerCase().includes(searchTerm));
        createButtons(filteredData);
    });
});
function openTab(evt, tabName) {
    var i, tabcontent, tablinks;
    tabcontent = document.getElementsByClassName("tabcontent");
    for (i = 0; i < tabcontent.length; i++) {
        tabcontent[i].style.display = "none";
    }
    tablinks = document.getElementsByClassName("tablinks");
    for (i = 0; i < tablinks.length; i++) {
        tablinks[i].classList.remove("active");
    }
    document.getElementById(tabName).style.display = "block";
    evt.currentTarget.classList.add("active");
}
function formatTime(timeString) {
    const parts = timeString.split(':');
    const hours = parseInt(parts[0]);
    const minutes = parseInt(parts[1]);
    let formattedTime = '';
    if (hours > 0) {
        formattedTime += `${hours} час`;
        if (hours === 1 || (hours > 20 && hours % 10 === 1)) {
            formattedTime += ' ';
        } else if (hours < 5 || hours > 20) {
            formattedTime += 'а ';
        } else {
            formattedTime += 'ов ';
        }
    }
    if (minutes > 0) {
        formattedTime += `${minutes} минут`;
        if (minutes !== 1 && minutes !== 21 && minutes !== 31 && minutes !== 41 && minutes !== 51) {
            formattedTime += ' ';
        }
    }
    return formattedTime;
}
document.getElementsByClassName("tablinks")[0].click();
const selectButton = document.querySelector('.select');
selectButton.addEventListener('click', function(event) {
    let selectedButtonsManikur = JSON.parse(localStorage.getItem('selectedButtonsManikur')) || {};
    let selectedButtonsPedikur = JSON.parse(localStorage.getItem('selectedButtonsPedikur')) || {};
    if(Object.keys(selectedButtonsManikur).length > 0 || Object.keys(selectedButtonsPedikur).length > 0) {
      window.location.href = "select_employee.html";
    }
    else {
      alert("Услуга не выбрана");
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