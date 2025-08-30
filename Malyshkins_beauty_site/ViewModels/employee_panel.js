function getNextMonthDates() {
    const dates = [];
    const today = new Date();
    let currentDate = new Date(today.getFullYear(), today.getMonth(), 1); 
    while (currentDate.getDay() !== 1) {
        currentDate.setDate(currentDate.getDate() + 1);
    }

    while (currentDate.getMonth() === today.getMonth()) {
      const formattedDate = currentDate.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
      dates.push(formattedDate);
      currentDate.setDate(currentDate.getDate() + 1);
    }
  
    return dates;
}
  
let currentWeekIndex = 0;
const weeks = []; 
function generateWeeks() {
  const dates = getNextMonthDates();
  let startIndex = 0;
  
  while (startIndex < dates.length) {
    weeks.push(dates.slice(startIndex, startIndex + 7));
    startIndex += 7;
  }
}

function getCurrentWeekIndex() {
    const today = new Date();
    const startDate = new Date(today.getFullYear(), today.getMonth(), 1);
    const dayOfWeek = startDate.getDay();
    const offset = (dayOfWeek === 0 ? 6 : dayOfWeek - 1); 
    const firstMonday = new Date(startDate);
    firstMonday.setDate(startDate.getDate() + offset);

    const daysSinceFirstMonday = Math.floor((today - firstMonday) / (1000 * 60 * 60 * 24));
    return Math.floor(daysSinceFirstMonday / 7);
}

async function displayCurrentWeek() {
    
  const response = await fetch('/api/getcatalog');
  const data = await response.json();
  const scheduleContainer = document.querySelector('.schedule');

  scheduleContainer.innerHTML = '';

  const controlsContainer = document.createElement('div');
  controlsContainer.classList.add('schedule-controls');

  const prevButton = document.createElement('button');
  prevButton.textContent = 'Предыдущая неделя';
  prevButton.onclick = prevWeek;
  
  const nextButton = document.createElement('button');
  nextButton.textContent = 'Следующая неделя';
  nextButton.onclick = nextWeek;

  controlsContainer.appendChild(prevButton);
  controlsContainer.appendChild(nextButton);

  scheduleContainer.appendChild(controlsContainer);

  const currentWeek = weeks[currentWeekIndex];

  currentWeek.forEach(day => {
    const dayDiv = document.createElement('div');
    dayDiv.classList.add('day');

    const dayHeader = document.createElement('div');
    dayHeader.classList.add('day-header');
    dayHeader.textContent = day;
    
    const ordersDiv = document.createElement('div');
    ordersDiv.classList.add('orders');

    
    let timeAdded = false;
    let startTimeClone;
    let totalCostPerRecord = {};
    let totalShedule = {};
    let user = JSON.parse(localStorage.getItem('user'));
    data.sort((a, b) => {
        const timeAStart = parseTime(a.orders[0].orderData.StartTimeOrder);
        const timeBStart = parseTime(b.orders[0].orderData.StartTimeOrder);
        const timeAEnd = parseTime(a.orders[0].orderData.FinalTimeOrder);
        const timeBEnd = parseTime(b.orders[0].orderData.FinalTimeOrder);
    
        if (timeAStart < timeBStart) return -1;
        if (timeAStart > timeBStart) return 1;
        
        if (timeAEnd < timeBEnd) return -1;
        if (timeAEnd > timeBEnd) return 1;
    
        return 0; 
    });
    
    data.forEach(item => {
        console.log(item);
        if(item.employeeData[0]._id === user._id){
            let statusClass = '';

            switch (item.statusData[0].NameStatusOrder) {
                case "Подтверждено":
                    statusClass = 'status-confirmed';
                    break;
                case "Отменено":
                    statusClass = 'status-cancelled';
                    break;
                case "Не подтверждено":
                    statusClass = 'status-not-confirmed';
                    break;
                case "Клиент не пришел":
                    statusClass = 'status-no-show';
                    break;
                case "Выполнено":
                    statusClass = 'status-completed';
                    break;
                default:
                    statusClass = '';
            }
            const dateParts = item.orders[0].orderData.DateOrder.split('.');
            const orderDate = new Date(dateParts[2], dateParts[1] - 1, dateParts[0]);
            const formattedDate = orderDate.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
            const startTime = item.orders[0].orderData.StartTimeOrder;
            const endTime = item.orders[0].orderData.FinalTimeOrder;
            if (formattedDate === day) {
                item.services.forEach(service => {
                    if (!totalCostPerRecord[item.IdOrder]) {
                        totalCostPerRecord[item.IdOrder] = service.CostService;
                    } else {
                        totalCostPerRecord[item.IdOrder] += service.CostService;
                    }
                    if (!totalShedule[formattedDate]) {
                        totalShedule[formattedDate] = { startTime: startTime, endTime: endTime };
                    } else {
                        totalShedule[formattedDate].startTime = startTime < totalShedule[formattedDate].startTime ? startTime : totalShedule[formattedDate].startTime;
                        totalShedule[formattedDate].endTime = endTime > totalShedule[formattedDate].endTime ? endTime : totalShedule[formattedDate].endTime;
                    }
                    
                });
                if (!timeAdded) {
                    const timeDiv = document.createElement('div');
                    timeDiv.innerHTML = `<div class="time ${statusClass}">${startTime} - ${endTime}</div><hr>`;
                    ordersDiv.appendChild(timeDiv);
                    startTimeClone = startTime;
                    timeAdded = true; 
                    const totalCostDiv = document.createElement('div');
                    totalCostDiv.innerHTML = `<div>Итого: ${totalCostPerRecord[item.IdOrder]} ₽</div><hr>`;
                    ordersDiv.appendChild(totalCostDiv);
                    const nameClient = document.createElement('div');
                    nameClient.innerHTML = `<div>Имя клиента: ${item.orders[0].userData.Name}</div><hr>`;
                    ordersDiv.appendChild(nameClient);
                    
                }
                else{
                    if(startTimeClone != startTime){
                        const timeDiv = document.createElement('div');
                        timeDiv.innerHTML = `<div class="time ${statusClass}">${startTime} - ${endTime}</div><hr>`;
                        ordersDiv.appendChild(timeDiv);
                        const totalCostDiv = document.createElement('div');
                        totalCostDiv.innerHTML = `<div>Итого: ${totalCostPerRecord[item.IdOrder]} ₽</div><hr>`;
                        ordersDiv.appendChild(totalCostDiv);
                    }
                }
    
                item.services.forEach(service => {
                    const serviceName = service.NameService;
                    const serviceDiv = document.createElement('div');
                    serviceDiv.classList.add('order');
                    serviceDiv.textContent = serviceName;
                    ordersDiv.appendChild(serviceDiv);
                    ordersDiv.innerHTML += '<hr>';
                    if (!totalCostPerRecord[item.IdOrder]) {
                        totalCostPerRecord[item.IdOrder] = service.CostService;
                    } else {
                        totalCostPerRecord[item.IdOrder] += service.CostService;
                    }
                    
                });
            }
        }
        
    });
    dayDiv.appendChild(dayHeader);
    const hr = document.createElement('hr');
    
    Object.keys(totalShedule).forEach(formattedDate => {
        const workStartTime = totalShedule[formattedDate].startTime;
        const workEndTime = totalShedule[formattedDate].endTime;
        const workTimeDiv = document.createElement('div');
        workTimeDiv.textContent = `График работы: ${workStartTime} - ${workEndTime}`;
        ordersDiv.appendChild(workTimeDiv);
    });
    dayDiv.appendChild(hr);
    dayDiv.appendChild(ordersDiv);

    scheduleContainer.appendChild(dayDiv);
    
  });
  
}
function prevWeek() {
  if (currentWeekIndex > 0) {
    currentWeekIndex--;
    displayCurrentWeek();
  }
}
function nextWeek() {
  if (currentWeekIndex < weeks.length - 1) {
    currentWeekIndex++;
    displayCurrentWeek();
  }
}

generateWeeks();
currentWeekIndex = getCurrentWeekIndex(); 
displayCurrentWeek();

function toggleProfilePopup() {
    var popup = document.getElementById("profilePopup");
    let user = JSON.parse(localStorage.getItem('user'))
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
function parseTime(timeString) {
    const [hours, minutes] = timeString.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
}
