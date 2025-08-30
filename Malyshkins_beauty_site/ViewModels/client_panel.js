document.addEventListener('DOMContentLoaded', updateUI);
async function updateUI() {
    let user = JSON.parse(localStorage.getItem('user'));
    const response = await fetch('/api/getcatalog');
    const data = await response.json();
    const buttonsContainer = document.getElementById("buttons-container");
    buttonsContainer.innerHTML = '';
    const uniqueIds = new Set();
    data.sort((a, b) => {
        const dateA = parseDate(a.orders[0].orderData.DateOrder);
        const dateB = parseDate(b.orders[0].orderData.DateOrder);
        return dateB - dateA; 
    });
    
    data.forEach(item => {
        const serviceId = item.IdOrder;
        if (!uniqueIds.has(serviceId) && item.orders[0].userData.Email == user.Email) {
            uniqueIds.add(serviceId);
            console.log(item);
            const button = document.createElement("button");
            button.classList.add('record');
            button.style.backgroundColor = 'transparent';
            button.style.borderColor = '#FF707070';
            button.style.fontFamily = 'Times New Roman';
            button.style.margin = '0.5vmax';
            button.style.borderRadius = '0.5vmax';
            button.style.textAlign = 'left';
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
                if(order.IdOrder == item.IdOrder)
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
            content6.textContent = `Время: ${item.orders[0].orderData.StartTimeOrder} - ${item.orders[0].orderData.FinalTimeOrder} `; 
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
};
function parseDate(dateString) {
    const [day, month, year] = dateString.split('.').map(Number);
    return new Date(year, month - 1, day);
}