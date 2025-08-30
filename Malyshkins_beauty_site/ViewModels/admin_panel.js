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
document.getElementsByClassName("tablinks")[0].click();
let contextMenu = null; 
document.addEventListener('DOMContentLoaded', updateUI);
async function updateUI() {
    const response = await fetch('/api/getcatalog');
    const data = await response.json();
    const buttonsContainer = document.getElementById("buttons-container3");
    const searchInput = document.getElementById("search-input4");

    data.sort((a, b) => {
        const datePartsA = a.orders[0].orderData.DateOrder.split('.').map(Number);
        const datePartsB = b.orders[0].orderData.DateOrder.split('.').map(Number);

        const dateA = new Date(datePartsA[2], datePartsA[1] - 1, datePartsA[0]);
        const dateB = new Date(datePartsB[2], datePartsB[1] - 1, datePartsB[0]);

        const timeA = parseTime2(a.orders[0].orderData.StartTimeOrder);
        const timeB = parseTime2(b.orders[0].orderData.StartTimeOrder);

        if (dateA < dateB) return 1;
        if (dateA > dateB) return -1;

        if (timeA < timeB) return 1;
        if (timeA > timeB) return -1;

        return 0;
    });

    function createButtons(filteredData) {
        const uniqueIds = new Set();
        buttonsContainer.innerHTML = '';
        filteredData.forEach(item => {
            const serviceId = item.IdOrder;
            if (!uniqueIds.has(serviceId)) {
                uniqueIds.add(serviceId);
                const button = document.createElement("button");
                button.classList.add('record');
                button.addEventListener('contextmenu', (event) => {
                    openModalOrderEdit(item);
                });
                button.style.backgroundColor = 'transparent';
                button.style.borderColor = '#FF707070';
                button.style.fontFamily = 'Times New Roman';
                button.style.margin = '0.5vmax';
                button.style.borderRadius = '0.5vmax';
                button.style.textAlign = 'left';
                button.style.width = '48.1%';
                const grid = document.createElement("div");
                grid.style.margin = "1.5vmax";

                const content = document.createElement("div");
                content.textContent = `Имя клиента: ${item.orders[0].userData.Name}`;
                content.style.fontSize = "1.5vmax";
                grid.appendChild(content);

                const content2 = document.createElement("div");
                content2.textContent = `Номер телефона: ${item.orders[0].userData.NumberPhone}`;
                content2.style.fontSize = "1.5vmax";
                grid.appendChild(content2);

                const content3 = document.createElement("div");
                content3.textContent = `Почта: ${item.orders[0].userData.Email}`;
                content3.style.fontSize = "1.5vmax";
                grid.appendChild(content3);
                let totalCost = 0;

                data.forEach(order => {
                    if (order.IdOrder == item.IdOrder)
                        totalCost += order.CostService;
                });

                const content4 = document.createElement("div");
                content4.textContent = `Общая стоимость: ${totalCost}₽`;
                content4.style.fontSize = "1.5vmax";
                grid.appendChild(content4);

                const content5 = document.createElement("div");
                content5.textContent = `Дата: ${item.orders[0].orderData.DateOrder}`;
                content5.style.fontSize = "1.5vmax";
                grid.appendChild(content5);

                const content6 = document.createElement("div");
                content6.textContent = `Время: ${item.orders[0].orderData.StartTimeOrder} - ${item.orders[0].orderData.FinalTimeOrder}`;
                content6.style.fontSize = "1.5vmax";
                grid.appendChild(content6);

                const content7 = document.createElement("div");
                content7.textContent = `Сотрудник: ${item.employeeData[0].Surname} ${item.employeeData[0].Name}`;
                content7.style.fontSize = "1.5vmax";
                grid.appendChild(content7);

                const content8 = document.createElement("div");
                content8.textContent = `Статус: ${item.statusData[0].NameStatusOrder}`;
                content8.style.fontSize = "1.5vmax";
                grid.appendChild(content8);

                button.appendChild(grid);
                buttonsContainer.appendChild(button);
            }
        });
    }

    function filterData() {
        const searchTerm = searchInput.value.toLowerCase();
        const startDateValue = document.getElementById('filter-start-date').value;
        const endDateValue = document.getElementById('filter-end-date').value;

        let filteredData = data.filter(item => item.orders[0].userData.Name.toLowerCase().includes(searchTerm));

        if (startDateValue && endDateValue) {
            const startDate = new Date(startDateValue);
            const endDate = new Date(endDateValue);

            filteredData = filteredData.filter(item => {
                const dateParts = item.orders[0].orderData.DateOrder.split('.').map(Number);
                const itemDate = new Date(dateParts[2], dateParts[1] - 1, dateParts[0]);
                return itemDate >= startDate && itemDate <= endDate;
            });
        }

        createButtons(filteredData);
    }

    createButtons(data);
    searchInput.addEventListener('input', filterData);
    document.getElementById('filter-start-date').addEventListener('change', filterData);
    document.getElementById('filter-end-date').addEventListener('change', filterData);
}

let contextMenuEmployees = null; 
document.addEventListener('DOMContentLoaded', updateListEmployee);
async function updateListEmployee() {
    const response = await fetch('/api/employees?role=Сотрудник&status=true');
    const data = await response.json();
    const buttonsContainer = document.getElementById("buttons-container");
    buttonsContainer.innerHTML = '';
    const searchInput = document.getElementById("search-input");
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
            button.addEventListener('contextmenu', (event) => {
                event.preventDefault();
                if (!contextMenuEmployees) {
                    showContextMenuEmployees(event, item);
                }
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
        });
    }
    createButtons(data);
    searchInput.addEventListener('input', () => {
        const searchTerm = searchInput.value.toLowerCase();
        const filteredData = data.filter(item => (item.Surname + " " + item.Name).toLowerCase().includes(searchTerm));
        createButtons(filteredData);
    });
}
let contextMenuGetRole = null; 
let getRoleContext = null; 
document.addEventListener('DOMContentLoaded', updateListGetRole);
async function updateListGetRole() {
    const response = await fetch('/api/getrole?status=false');
    const data = await response.json();
    const buttonsContainer = document.getElementById("buttons-container4");
    buttonsContainer.innerHTML = '';
    const searchInput = document.getElementById("search-input3");
    function createButtons(filteredData) {
        buttonsContainer.innerHTML = ''; 
        filteredData.forEach(item => {
            const button = document.createElement("button");
            button.style.backgroundColor = 'transparent';
            button.style.borderColor = '#FF707070';
            button.style.fontFamily = 'Times New Roman';
            button.style.margin = '0.5vmax';
            button.style.borderRadius = '0.5vmax';
            button.style.textAlign = 'left';
            button.style.width = "28vmax";
            button.classList.add('getrole-button');
            button.addEventListener('contextmenu', (event) => {
                event.preventDefault();
                if (!contextMenuGetRole) {
                    showContextGetRole(event, item);
                }
            });
            const grid = document.createElement("div");
            grid.style.margin = "1.5vmax";
            const content = document.createElement("div");
            content.textContent = `Пользователь: ${item.users[0].Surname} ${item.users[0].Name}`;
            content.style.fontSize = "1.5vmax";
            grid.appendChild(content);
            
            const content2 = document.createElement("div");
            content2.textContent = `Номер телефона: ${item.users[0].NumberPhone}`;
            content2.style.fontSize = "1.5vmax";
            grid.appendChild(content2);
            
            const content3 = document.createElement("div");
            content3.textContent = `Адрес эл. почты: ${item.users[0].Email}`;
            content3.style.fontSize = "1.5vmax";
            grid.appendChild(content3);
            
            button.appendChild(grid);
            buttonsContainer.appendChild(button);
        });
    }
    createButtons(data);
    searchInput.addEventListener('input', () => {
        const searchTerm = searchInput.value.toLowerCase();
        const filteredData = data.filter(item => {
            const fullName = `${item.users[0].Surname} ${item.users[0].Name}`.toLowerCase();
            return fullName.includes(searchTerm);
        });
        createButtons(filteredData);
    });
}
async function showContextGetRole (event, item) {
    if (contextMenuGetRole) {
        document.body.removeChild(contextMenuGetRole); 
    }
    var popup = document.getElementById("profilePopup4");
    if (popup.style.display === "block") {
        popup.style.display = "none";
    } else {
        popup.style.display = "block";
    }
    popup.style.left = `${event.clientX}px`;
    popup.style.top = `${event.clientY}px`;
    getRoleContext = item;
}   
let contextMenuServices = null; 
document.addEventListener('DOMContentLoaded', updateListServices);
async function updateListServices() {
    const response = await fetch('/api/services');
    const data = await response.json();
    const buttonsContainer = document.getElementById("buttons-container2");
    buttonsContainer.innerHTML = '';
    const searchInput = document.getElementById("search-input2");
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
            button.classList.add('service-button');
            button.addEventListener('contextmenu', (event) => {
                openModalServiceEdit(item);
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
}
async function getStatuses() {
    const response = await fetch('/api/statusorder');
    const statuses = await response.json();
    return statuses;
}
let employee = "";
async function showContextMenuEmployees(event, item) {
    if (contextMenuEmployees) {
        document.body.removeChild(contextMenuEmployees); 
    }
    var popup = document.getElementById("profilePopup2");
    if (popup.style.display === "block") {
        popup.style.display = "none";
    } else {
        popup.style.display = "block";
    }
    popup.style.left = `${event.clientX}px`;
    popup.style.top = `${event.clientY}px`;
    employee = item;
}    

function toggleProfilePopup() {
    var popup = document.getElementById("profilePopup");
    let user = JSON.parse(localStorage.getItem('user'));
    document.getElementById("name").innerText = `${user.Surname} ${user.Name}`;
    if (popup.style.display === "block") {
        popup.style.display = "none";
    } else {
        popup.style.display = "block";
    }
}

function logout() {
    document.getElementById("name").innerText = "";
    localStorage.removeItem('user');
    window.location.href = "index.html";
}
function closeModal1(){
    var popup = document.getElementById("profilePopup");
    popup.style.display = "none";
}
async function hide() {
    const requestBody = {
        _id: employee._id,
        Status: false
    };
    const response = await fetch('/api/updateemployee', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
    });
    updateListEmployee();
    var popup = document.getElementById("profilePopup2");
    popup.style.display = "none";
}
async function completeOrderGetRole() {
    const requestBody = {
        _id: getRoleContext.IdUser,
    };
    const requestBody2 = {
        _id: getRoleContext._id,
    };
    const response = await fetch('/api/updateemployee2', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
    });
    const response2 = await fetch('/api/updategetrole', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody2)
    });
    updateListGetRole();
    var popup = document.getElementById("profilePopup4");
    popup.style.display = "none";
}
let contextMenuServicesEdit = null; 
let contextMenuServicesAdd = null;
async function openModalAddService() {
    const modal = document.getElementById('addServiceModal');
    const statusSelect = document.getElementById('addCategoryService');
    
    statusSelect.innerHTML = '';
    
    const category = await getCategory(); 
    
    category.forEach(category => {
        const option = document.createElement('option');
        option.value = category._id;
        option.textContent = category.NameCategory;
        option.selected = true;
        statusSelect.appendChild(option);
    });

    modal.style.display = 'block';
}
let CategoryIdModal;
async function openModalServiceEdit(item) {
    event.preventDefault();
    const modal = document.getElementById('editServiceModal');
    const statusSelect = document.getElementById('editCategoryService');
    let NameService = document.getElementById('editNameService');
    let TimeService = document.getElementById('editTimeService');
    let DescriptionService = document.getElementById('editDescService');
    let CostService = document.getElementById('editCostService');
    NameService.value = item.NameService;
    TimeService.value = item.TimeService;
    DescriptionService.value = item.DescriptionService;
    CostService.value = item.CostService;
    CategoryIdModal = item._id;
    
    statusSelect.innerHTML = '';
    
    const category = await getCategory(); 
    
    category.forEach(category => {
        const option = document.createElement('option');
        option.value = category._id;
        option.textContent = category.NameCategory;
        statusSelect.appendChild(option);
        if (option.value == item.IdCategory) {
            option.selected = true;
        }
    });
    modal.style.display = 'block';
}
let OrderIdModal;
async function openModalOrderEdit(item) {
    event.preventDefault();
    const modal = document.getElementById('EditOrderModal');
    const statusSelect = document.getElementById('editStatusOrder');
    let editNameClientOrder = document.getElementById('editNameClientOrder');
    let editNumberPhoneClientOrder = document.getElementById('editNumberPhoneClientOrder');
    let editEmailOrder = document.getElementById('editEmailOrder');
    let editDateOrder = document.getElementById('editDateOrder');
    let editTimeOrder = document.getElementById('editTimeOrder');
    let editEmployeeOrder = document.getElementById('editEmployeeOrder');
    editNameClientOrder.textContent = `Имя клиента: ${item.orders[0].userData.Name}`;
    editNumberPhoneClientOrder.textContent = `Номер телефона клиента: ${item.orders[0].userData.NumberPhone}`;
    editEmailOrder.textContent = `Почта: ${item.orders[0].userData.Email}`;
    editDateOrder.textContent = `Дата: ${item.orders[0].orderData.DateOrder}`;
    editTimeOrder.textContent = `Время: ${item.orders[0].orderData.StartTimeOrder} - ${item.orders[0].orderData.FinalTimeOrder}`;
    editEmployeeOrder.textContent = `Сотрудник: ${item.employeeData[0].Surname} ${item.employeeData[0].Name}`;
    OrderIdModal = item.IdOrder;
    
    statusSelect.innerHTML = '';
    
    const statuses = await getStatuses(); 
    
    statuses.forEach(status => {
        const option = document.createElement('option');
        option.value = status._id;
        option.textContent = status.NameStatusOrder;
        statusSelect.appendChild(option);
        if (item.statusData[0]._id == status._id) {
            option.selected = true;
        }
    });
    modal.style.display = 'block';
}
function closeModalOrder() {
    const modal = document.getElementById('EditOrderModal');
    modal.style.display = 'none';
}
function closeModalServiceEdit() {
    const modal = document.getElementById('editServiceModal');
    modal.style.display = 'none';
}
function closeModal() {
    const modal = document.getElementById('addServiceModal');
    modal.style.display = 'none';
}
async function saveOrder() {
    const selectedStatus = document.getElementById('editStatusOrder').value;
    const requestBody = {
        _id: OrderIdModal,
        Status: selectedStatus
    };
    const response = await fetch('/api/updateorder', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
    });
    
    closeModalOrder();
    updateUI();
}
async function saveEditService() {
    let NameService = document.getElementById('editNameService').value;
    let TimeService = document.getElementById('editTimeService').value;
    let DescriptionService = document.getElementById('editDescService').value;
    let CostService = document.getElementById('editCostService').value;
    let IdCategory = document.getElementById('editCategoryService').value;
    let _id = CategoryIdModal;
    const response = await fetch('/api/updateservice', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({_id, NameService, CostService, IdCategory, DescriptionService, TimeService })
    });
    
    closeModalServiceEdit();
    updateListServices();
}
async function saveService() {
    let NameService = document.getElementsByClassName('addNameService')[0].value;
    let TimeService = document.getElementsByClassName('addTimeService')[0].value;
    let DescriptionService = document.getElementsByClassName('addDescService')[0].value;
    let CostService = document.getElementsByClassName('addCostService')[0].value;
    let Category = document.getElementsByClassName('addCategoryService')[0].value;
    
    const response = await fetch('/api/addservice', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ NameService, TimeService, DescriptionService, CostService, Category })
    });
    
    closeModal();
    updateListServices();
}

async function getCategory() {
    const response = await fetch('/api/category');
    const category = await response.json();
    return category;
}
document.body.addEventListener('click', () => {
    var popup = document.getElementById("profilePopup2");
    popup.style.display = "none";
    var popup2 = document.getElementById("profilePopup3");
    popup2.style.display = "none";
    var popup3 = document.getElementById("profilePopup4");
    popup3.style.display = "none";
});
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
function parseTime(timeString) {
    const parts = timeString.split(' ');
    let hours = 0;
    let minutes = 0;

    for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (!isNaN(parseInt(part))) {
            if (i < parts.length - 1 && (parts[i + 1] === 'час' || parts[i + 1] === 'часа' || parts[i + 1] === 'часов')) {
                hours += parseInt(part);
            } else if (i < parts.length - 1 && (parts[i + 1] === 'минута' || parts[i + 1] === 'минуты' || parts[i + 1] === 'минут')) {
                minutes += parseInt(part);
            } else {
                minutes += parseInt(part);
            }
        }
    }
    let formattedTime = '';
    if (hours < 10) {
        formattedTime += `0${hours}:`;
    }
    else if(hours == 0){
        formattedTime += `00:`;
    }
    else {
        formattedTime += `${hours}:`;
    }
    if (minutes < 10) {
        formattedTime += `0${minutes}:00`;
    }
    else if(minutes == 0){
        formattedTime += `00:00`;
    }
    else {
        formattedTime += `${minutes}:00`;
    }
    return formattedTime;
}

function parseTime2(timeString) {
    const [hours, minutes] = timeString.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
}


async function createReportOrders2(startDate, endDate) {
    const response = await fetch('/api/getcatalog');
    const data = await response.json();
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    function centerText(text, y) {
        const textWidth = doc.getStringUnitWidth(text) * doc.internal.getFontSize() / doc.internal.scaleFactor;
        const textX = (pageWidth - textWidth) / 2;
        doc.text(text, textX, y);
    }

    function formatDate(date) {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return date.toLocaleDateString('ru-RU', options);
    }

    const formattedStartDate = formatDate(startDate);
    const formattedEndDate = formatDate(endDate);

    doc.addFont('Resources/Font/times.ttf', 'times', 'normal');
    doc.setFont('times');
    doc.text("ИП «Malyshkin's beauty»", 15, 10);
    centerText(`Отчет по оказанным услугам с ${formattedStartDate} по ${formattedEndDate}`, 20);

    let yOffset = 40;

    const groupedData = data.reduce((acc, item) => {
        const orderDate = new Date(item.orders[0].orderData.DateOrder.split('.').reverse().join('-'));

        if (orderDate < startDate || orderDate > endDate) {
            return acc; 
        }

        const employeeId = item.employeeData[0]._id;
        const employeeName = `${item.employeeData[0].Surname} ${item.employeeData[0].Name}`;

        if (!acc[employeeId]) {
            acc[employeeId] = {
                employeeName: employeeName,
                services: {}
            };
        }

        item.services.forEach(service => {
            if (item.statusData[0].NameStatusOrder !== 'Выполнено') {
                return;
            }

            const serviceId = service._id;
            const costService = Number(service.CostService) || 0;

            if (!acc[employeeId].services[serviceId]) {
                acc[employeeId].services[serviceId] = {
                    NameService: service.NameService,
                    CostService: costService,
                    Quantity: 0,
                    TotalCost: 0
                };
            }

            acc[employeeId].services[serviceId].Quantity += 1;
            acc[employeeId].services[serviceId].TotalCost += costService;
        });

        return acc;
    }, {});

    Object.values(groupedData).forEach(employeeData => {
        doc.text(`Сотрудник: ${employeeData.employeeName}`, 15, yOffset);

        let services = Object.values(employeeData.services).map((service, idx) => [
            idx + 1,
            `${service.CostService} руб.`,
            service.NameService,
            service.Quantity,
            `${service.TotalCost} руб.`
        ]);

        let totalCost = services.reduce((acc, service) => acc + Number(service[4].replace(' руб.', '')), 0);

        services.push(['Итого:', '', '', '', `${totalCost} руб.`]);

        doc.autoTable({
            startY: yOffset + 10,
            head: [['№ п/п', 'Цена услуги', 'Наименование услуги', 'Количество', 'Итоговая стоимость']],
            body: services,
            styles: {
                font: 'times',
                fontStyle: 'normal',
                fontSize: 10
            }
        });

        yOffset = doc.previousAutoTable.finalY + 20; 
    });

    doc.save(`Отчет по оказанным услугам с ${formattedStartDate} по ${formattedEndDate}.pdf`);
}



function showDateRangePicker() {
    document.getElementById('dateRangeModal').style.display = 'block';
}

function closeDateRangeModal() {
    document.getElementById('dateRangeModal').style.display = 'none';
}

async function createReportOrdersWithDateRange() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    closeDateRangeModal();
    await createReportOrders2(new Date(startDate), new Date(endDate));
}

function parseDate(dateString) {
    const [day, month, year] = dateString.split('.').map(Number);
    return new Date(year, month - 1, day);
}