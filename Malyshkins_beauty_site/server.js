const express = require('express');
const { MongoClient, ObjectId  } = require('mongodb');
const autoTable = require('jspdf-autotable');
const app = express();
const PORT = process.env.PORT || 3000;
const mongoURI = 'mongodb://localhost:27017';
const dbName = 'manik';

app.use(express.json());

app.get('/api/data', async (req, res) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const collection = db.collection('Service');
    
    const categoryName = req.query.category;

    const data = await collection.aggregate([
      {
        $lookup: {
          from: 'Category',
          localField: 'IdCategory',
          foreignField: '_id',
          as: 'category'
        }
      },
      {
        $unwind: '$category'
      },
      {
        $match: {
          'category.NameCategory': categoryName
        }
      },
      {
        $project: {
          _id: { $toString: '$_id' },
          NameService: 1,
          CostService: 1,
          DescriptionService: 1,
          TimeService: 1,
          categoryName: '$category.NameCategory'
        }
      }
    ]).toArray();
    
    res.json(data);
    client.close();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});
app.get('/api/employees', async (req, res) => {
  try {
      const client = new MongoClient(mongoURI);
      await client.connect();
      const db = client.db(dbName);
      const collection = db.collection('User');
      
      const roleName = req.query.role;
      const status = req.query.status; 

      const pipeline = [
          {
              $lookup: {
                  from: 'Role',
                  localField: 'IdRole',
                  foreignField: '_id',
                  as: 'role'
              }
          },
          {
              $unwind: '$role'
          },
          {
              $match: {
                  'role.NameRole': roleName
              }
          },
          {
              $project: {
                  _id: { $toString: '$_id' },
                  Surname: 1,
                  Name: 1,
                  Login: 1,
                  Password: 1,
                  NumberPhone: 1,
                  Email: 1,
                  Description: 1,
                  Status: 1,
                  roleName: '$role.NameRole'
              }
          }
      ];
      if (status && status === 'true') {
          pipeline.push({
              $match: {
                  Status: true
              }
          });
      }
      const data = await collection.aggregate(pipeline).toArray();
      res.json(data);
      client.close();
  } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server Error' });
  }
});

app.get('/api/findemployee', async (req, res) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const collection = db.collection('User');
    const userId = req.query._id;

    const user = await collection.findOne({ _id: ObjectId.createFromHexString(userId) });

    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' }); 
    }

    client.close();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});
app.get('/api/findservice', async (req, res) => {
  try {
      const client = new MongoClient(mongoURI);
      await client.connect();
      const db = client.db(dbName);
      const collection = db.collection('Service');
      const userId = req.query._id;

      const user = await collection.findOne({ _id: ObjectId.createFromHexString(userId) });

      if (user) {
          res.json(user);
      } else {
          res.status(404).json({ message: 'Service not found' });
      }

      client.close();
  } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server Error' });
  }
});
let IdOrder = ""; 

const setIdOrder = async (req, res, next) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const collection = db.collection('Order');

    const { userData, orderData, emailCorrect } = req.body;
    orderData["IdEmployee"] = new ObjectId(orderData["IdEmployee"]);
    orderData["IdStatus"] = new ObjectId(orderData["IdStatus"]);
    const Email = userData["Email"];
    const userExists2 = await collection.findOne({ 'userData.Email':Email });
    if (userExists2 && userExists2.userData.Email != emailCorrect) {
      return res.status(400).json({ message: 'Почта занята' });
    }
    const result = await collection.insertOne({ userData, orderData });

    IdOrder = result.insertedId;

    client.close();
    next(); 
  } catch (error) {
    console.error('Error while saving order:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

app.post('/api/order', setIdOrder, (req, res) => {
  res.status(201).json({ message: 'Order saved successfully', orderId: IdOrder });
});

app.post('/api/catalog', async (req, res) => {
  try {
    if (!IdOrder) {
      return res.status(400).json({ message: 'idOrder is not set' });
    }

    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const collection = db.collection('CatalogService');

    const { CostService, Service } = req.body;
    const IdService = new ObjectId(Service);
    const result = await collection.insertOne({ CostService, IdService, IdOrder });

    client.close();

    res.status(201).json({ message: 'Catalog data saved successfully', catalogId: result.insertedId });
  } catch (error) {
    console.error('Error while saving catalog data:', error);
    res.status(500).json({ message: 'Server Error' });
  }
});
app.get('/api/getcatalog', async (req, res) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const collection = db.collection('CatalogService');
    
    const data = await collection.aggregate([
      {
        $lookup: {
          from: 'Service',
          localField: 'IdService',
          foreignField: '_id',
          as: 'services'
        }
      },
      {
        $lookup: {
          from: 'Order',
          localField: 'IdOrder',
          foreignField: '_id',
          as: 'orders'
        }
      },
      {
        $lookup: {
          from: 'User',
          localField: 'orders.orderData.IdEmployee',
          foreignField: '_id',
          as: 'employeeData'
        }
      },
      {
        $lookup: {
          from: 'StatusOrder',
          localField: 'orders.orderData.IdStatus',
          foreignField: '_id',
          as: 'statusData'
        }
      }
    ]).toArray();
    
    res.json(data);
    client.close();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});
app.get('/api/statusorder', async (req, res) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const collection = db.collection('StatusOrder');
    
    const statuses = await collection.find({}).toArray();
    
    res.json(statuses);
    client.close();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});
app.get('/api/services', async (req, res) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const collection = db.collection('Service');
    
    const services = await collection.find({}).toArray();
    
    res.json(services);
    client.close();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});
app.get('/api/category', async (req, res) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const collection = db.collection('Category');
    
    const category = await collection.find({}).toArray();
    
    res.json(category);
    client.close();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});
app.get('/api/getrole', async (req, res) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const collection = db.collection('GetRole');
    const status = req.query.status;
    const getRole = [
    {
      $lookup: {
        from: 'User',
        localField: 'IdUser',
        foreignField: '_id',
        as: 'users'
      }
    }];
    if (status && status === 'false') {
      getRole.push({
          $match: {
              Status: false
          }
      });
    }
    const data = await collection.aggregate(getRole).toArray();
    res.json(data);
    client.close();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});
app.get('/api/orders', async (req, res) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const collection = db.collection('Order');
    
    const data = await collection.aggregate([
      {
        $lookup: {
          from: 'User',
          localField: 'orderData.IdEmployee',
          foreignField: '_id',
          as: 'employee'
        }
      },
      {
        $lookup: {
          from: 'StatusOrder',
          localField: 'orderData.IdStatus',
          foreignField: '_id',
          as: 'status'
        }
      }
    ]).toArray();
    
    res.json(data);
    client.close();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');

app.use(bodyParser.json());
let confirmationCode;
app.post('/send-confirmation-code', async (req, res) => {
  try {
    confirmationCode = uuidv4();
      const { email } = req.body;
      const transporter = nodemailer.createTransport({
          host: 'smtp.mail.ru', 
          port: 465, 
          secure: true,
          auth: {
              user: 'akim.mustafaev.2016@mail.ru', 
              pass: '6cU9MRgQMfN992HCQzJA' 
          }
      });
      const mailOptions = {
          from: 'akim.mustafaev.2016@mail.ru', 
          to: email,
          subject: 'ИП "Malyshkins beauty. Код подтверждения записи.', 
          text: `Ваш код для подтверждения записи: ${confirmationCode}` 
      };

      await transporter.sendMail(mailOptions);

      res.status(200).json({ message: 'Confirmation email sent successfully' });
  } catch (error) {
      console.error('Error sending confirmation email:', error);
      res.status(500).json({ error: 'Failed to send confirmation email' });
  }
});
const { jsPDF } = require('jspdf');
async function fetchCatalogData() {
  const response = await fetch('http://localhost:3000/api/getcatalog');
  const data = await response.json();
  return data;
}
const transporter = nodemailer.createTransport({
  host: 'smtp.mail.ru',
  port: 465,
  secure: true,
  auth: {
      user: 'akim.mustafaev.2016@mail.ru',
      pass: '6cU9MRgQMfN992HCQzJA'
  }
});
app.post('/send-recording-details', async (req, res) => {
  try {
    const { email, _id } = req.body;

    const catalogData = await fetchCatalogData();
    const userRecords = catalogData.filter(record => record.IdOrder === _id);

    if (userRecords.length === 0) {
      return res.status(404).json({ error: 'Запись не найдена' });
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    doc.addFont('Resources/Font/times.ttf', 'times', 'normal');
    doc.setFont('times');
    doc.text("ИП «Malyshkin's beauty»", 15, 10);

    const today = new Date();
    const day = today.getDate();
    const month = today.getMonth() + 1; 
    const year = today.getFullYear();
    
    const formattedToday = `Квитанция от ${day} ${getMonthName(month)} ${year} г.`;

    const dateParts = userRecords[0].orders[0].orderData.DateOrder.split('.');
    const formattedDate = `${parseInt(dateParts[0])} ${getMonthName(parseInt(dateParts[1]))} ${dateParts[2]} г.`;
    centerText(`${formattedToday}`, 20);

    let yOffset = 25;

    const services = [['№', 'Наименование услуги', 'Цена']];
    let totalCost = 0;
    userRecords.forEach((userRecord, recordIndex) => {
      userRecord.services.forEach((service, index) => {
        const serviceCost = Number(service.CostService) || 0;
        const serviceTotalCost = serviceCost;
        services.push([
          `${recordIndex + 1}`,
          service.NameService,
          `${serviceCost} руб.`
        ]);
        totalCost += serviceTotalCost;
      });
    });
    services.push(['Итого:', '', `${totalCost} руб.`]);

    doc.autoTable({
      startY: yOffset,
      head: services.slice(0, 1),
      body: services.slice(1),
      theme: 'grid',
      styles: {
        font: 'times',
        fontStyle: 'normal',
        fontSize: 13
      },
      columnStyles: {
        0: { cellWidth: 17 },
        2: { cellWidth: 25 }
      }
    });

    doc.text(`Сотрудник: ${userRecords[0].employeeData[0].Surname} ${userRecords[0].employeeData[0].Name}`, 15, doc.autoTable.previous.finalY + 10);

    const recordDate = userRecords[0].orders[0].orderData.DateOrder.split('.');
    const formattedRecordDate = `${parseInt(recordDate[0])} ${getMonthName(parseInt(recordDate[1]))} ${recordDate[2]} г. в ${userRecords[0].orders[0].orderData.StartTimeOrder}`;
    doc.text(`Дата записи: ${formattedRecordDate}`, 15, doc.autoTable.previous.finalY + 20);

    const pdfPath = `recording-details.pdf`;
    doc.save(pdfPath);

    const mailOptions = {
      from: 'akim.mustafaev.2016@mail.ru',
      to: email,
      subject: 'Malyshkins beauty. Ваша запись подтверждена. Подробная информация о записи:',
      attachments: [
        {
          filename: `${formattedToday}.pdf`,
          path: pdfPath
        }
      ]
    };

    await transporter.sendMail(mailOptions);

    function getMonthName(month) {
      const monthNames = [
        "января", "февраля", "марта",
        "апреля", "мая", "июня", "июля",
        "августа", "сентября",
        "октября", "ноября", "декабря"
      ];
      return monthNames[month - 1];
    }

    function centerText(text, y) {
      const textWidth = doc.getStringUnitWidth(text) * doc.internal.getFontSize() / doc.internal.scaleFactor;
      const textX = (pageWidth - textWidth) / 2;
      doc.text(text, textX, y);
    }

    res.status(200).json({ message: 'Электронное письмо с деталями записи успешно отправлено' });

  } catch (error) {
    console.error('Ошибка при отправке электронного письма с деталями записи:', error);
    res.status(500).json({ error: 'Не удалось отправить электронное письмо с деталями записи' });
  }
});


app.post('/verify-confirmation-code', (req, res) => {
  const enteredCode = req.body.code;

  if (enteredCode === confirmationCode) {
      res.status(200).json({ message: 'Код подтверждения верен' });
  } else {
      res.status(400).json({ error: 'Неверный код подтверждения' });
  }
});
const bcrypt = require('bcrypt');
app.post('/register', async (req, res) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const { Surname, Name, Login, Password, NumberPhone, Email  } = req.body;
    const collection = db.collection('User');
    const userExists = await collection.findOne({ Login});
    const userExists2 = await collection.findOne({ Email });
    const IdRole = new ObjectId("66132c34e47ad6455e35ebe8");
    if (userExists) {
      return res.status(400).json({ message: 'Логин занят'});
    }
    if (userExists2) {
      return res.status(400).json({ message2: 'Почта занята' });
    }
     const hashedPassword = await bcrypt.hash(Password, 10);
    const newUser = { Surname, Name, Login, Password : hashedPassword, NumberPhone, Email,IdRole };
    await collection.insertOne(newUser);

    res.status(201).json({ message: 'Пользователь успешно зарегистрирован' });
  } catch (error) {
    console.error('Ошибка регистрации:', error);
    res.status(500).json({ message: 'Ошибка сервера при регистрации пользователя' });
  }
});
app.post('/api/addservice', async (req, res) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const { NameService, CostService, Category, DescriptionService, TimeService } = req.body;
    const collection = db.collection('Service');
    const IdCategory = new ObjectId(Category);
    const newService = { NameService, CostService, IdCategory, DescriptionService, TimeService};
    await collection.insertOne(newService);

    res.status(201).json({ message: 'Услуга успешно добавлена' });
  } catch (error) {
    console.error('Ошибка услуги:', error);
    res.status(500).json({ message: 'Ошибка сервера при добавлении услуги' });
  }
});
app.post('/api/addgetrole', async (req, res) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const { User, Status } = req.body;
    const collection = db.collection('GetRole');
    const IdUser = new ObjectId(User);

    const existingRequest = await collection.findOne({ IdUser, Status });

    if (existingRequest) {
      return res.status(400).json({ message: 'Заявка с данным IdUser уже существует' });
    }

    const newGetRole = { IdUser, Status : false };
    await collection.insertOne(newGetRole);

    res.status(201).json({ message: 'Заявка на роль успешно добавлена' });
  } catch (error) {
    console.error('Ошибка заявки:', error);
    res.status(500).json({ message: 'Ошибка сервера при добавлении заявки на роль' });
  }
});

app.post('/login', async (req, res) => {
  try {
      const client = new MongoClient(mongoURI);
      await client.connect();
      const db = client.db(dbName);
      const { Login, Password } = req.body;
      
      const user = await db.collection('User').findOne({ Login });
      const passwordMatch = await bcrypt.compare(Password, user.Password);
      if (!passwordMatch) {
          return res.status(401).json({ message: 'Неверный логин или пароль' });
      }
      res.status(200).json({ message: 'Успешная аутентификация', user });
  } catch (error) {
      console.error('Ошибка аутентификации:', error);
      res.status(500).json({ message: 'Ошибка сервера при аутентификации' });
  }
});
app.post('/api/updateorder', async (req, res) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const { _id, Status } = req.body; 
    const collection = db.collection('Order');
    const filter = { _id: new ObjectId(_id) };
    console.log(filter);
    const updateResult = await collection.updateOne(filter, { $set: { "orderData.IdStatus": new ObjectId(Status) } });

    if (updateResult.modifiedCount === 1) {
      res.status(200).json({ message: 'Запись успешно обновлена' });
    } else {
      res.status(404).json({ message: 'Запись не найдена' });
    }
  } catch (error) {
    console.error('Ошибка обновления:', error);
    res.status(500).json({ message: 'Ошибка сервера при обновлении записи' });
  } 
});
app.post('/api/updateemployee', async (req, res) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const { _id, Status } = req.body; 
    const collection = db.collection('User');
    
    const filter = { _id: new ObjectId(_id) };
    const updateResult = await collection.updateOne(filter, { $set: { Status : Status } });

    if (updateResult.modifiedCount === 1) {
      res.status(200).json({ message: 'Сотрудник успешно скрыт' });
    } else {
      res.status(404).json({ message: 'Сотрудник не найден' });
    }
  } catch (error) {
    console.error('Ошибка обновления:', error);
    res.status(500).json({ message: 'Ошибка сервера при обновлении сотрудника' });
  } 
});
app.post('/api/updateemployee2', async (req, res) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const { _id } = req.body; 
    const collection = db.collection('User');
    
    const filter = { _id: new ObjectId(_id) };
    const updateResult = await collection.updateOne(filter, { $set: { Status : true, IdRole : new ObjectId('66132c1ce47ad6455e35ebe6'), 
    Description : "топ-мастер маникюра и педикюра" } });

    if (updateResult.modifiedCount === 1) {
      res.status(200).json({ message: 'Сотрудник успешно скрыт' });
    } else {
      res.status(404).json({ message: 'Сотрудник не найден' });
    }
  } catch (error) {
    console.error('Ошибка обновления:', error);
    res.status(500).json({ message: 'Ошибка сервера при обновлении сотрудника' });
  } 
});
app.post('/api/updateservice', async (req, res) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const { _id, NameService, CostService, IdCategory, DescriptionService, TimeService } = req.body; 
    const collection = db.collection('Service');
    
    const filter = { _id: new ObjectId(_id) };
    const Category = new ObjectId(IdCategory);
    const updateResult = await collection.updateOne(filter, { $set: { NameService : NameService,  CostService : parseInt(CostService, 10) , IdCategory : Category, DescriptionService : DescriptionService, TimeService : TimeService } });

    if (updateResult.modifiedCount === 1) {
      res.status(200).json({ message: 'Услуга успешно изменена' });
    } else {
      res.status(404).json({ message: 'Услуга не найдена' });
    }
  } catch (error) {
    console.error('Ошибка обновления:', error);
    res.status(500).json({ message: 'Ошибка сервера при обновлении услуги' });
  } 
});
app.post('/api/updategetrole', async (req, res) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const { _id } = req.body; 
    const collection = db.collection('GetRole');
    
    const filter = { _id: new ObjectId(_id) };
    const Status = true;
    const updateResult = await collection.updateOne(filter, { $set: { Status : Status} });

    if (updateResult.modifiedCount === 1) {
      res.status(200).json({ message: 'Заявка на выдачи роли успешно изменена' });
    } else {
      res.status(404).json({ message: 'Заявка на выдачи роли не найдена' });
    }
  } catch (error) {
    console.error('Ошибка обновления:', error);
    res.status(500).json({ message: 'Ошибка сервера при обновлении заявки на выдачи роли' });
  } 
});
app.post('/api/updatestatusorder', async (req, res) => {
  try {
    const client = new MongoClient(mongoURI);
    await client.connect();
    const db = client.db(dbName);
    const { _id } = req.body; 
    const collection = db.collection('Order');
    
    const filter = { _id: new ObjectId(_id) };
    const updateResult = await collection.updateOne(filter, { $set: { "orderData.IdStatus": new ObjectId('66132db3e47ad6455e35ebfa')} });

    if (updateResult.modifiedCount === 1) {
      res.status(200).json({ message: 'Статус заявки успешно изменен' });
    } else {
      res.status(404).json({ message: 'Статус заявки не изменен' });
    }
  } catch (error) {
    console.error('Ошибка обновления:', error);
    res.status(500).json({ message: 'Ошибка сервера при обновлении статуса заявки' });
  } 
});
app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
});
app.use(express.static('Views'));
app.use('/Styles', express.static(__dirname + '/Styles'));
app.use('/Resources/Image', express.static(__dirname + '/Resources/Image'));
app.use('/Resources/Font', express.static(__dirname + '/Resources/Font'));
app.use('/ViewModels', express.static(__dirname + '/ViewModels'));

