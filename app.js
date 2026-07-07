var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');
var sanitizeInput = require('./middleware/sanitizeInput');
var authenticateSession = require('./middleware/authenticateSession');

var indexRouter = require('./routes/index');
var authRouter = require('./routes/auth');
var dashboardRouter = require('./routes/dashboard');
var checkinsRouter = require('./routes/checkins');
var roomsRouter = require('./routes/rooms');
var feesRouter = require('./routes/fees');
var ordersRouter = require('./routes/orders');
var customersRouter = require('./routes/customers');
var complaintsRouter = require('./routes/complaints');
var maintenanceReqRouter = require('./routes/maintenance_req');
var userRouter = require('./routes/user');
var cleaningRouter = require('./routes/cleaning');
var logsRouter = require('./routes/logs');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(sanitizeInput);
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/auth', authRouter);
app.use('/dashboard', authenticateSession, dashboardRouter);
app.use('/checkins', authenticateSession, checkinsRouter);
app.use('/rooms', authenticateSession, roomsRouter);
app.use('/fees', authenticateSession, feesRouter);
app.use('/orders', authenticateSession, ordersRouter);
app.use('/customers', authenticateSession, customersRouter);
app.use('/complaints', authenticateSession, complaintsRouter);
app.use('/repairs', authenticateSession, maintenanceReqRouter);
app.use('/user', authenticateSession, userRouter);
app.use('/cleaning', authenticateSession, cleaningRouter);
app.use('/logs', authenticateSession, logsRouter);
// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  if (req.originalUrl && (req.originalUrl.indexOf('/api-docs') !== 0)) {
    return res.status(err.status || 500).json({
      code: err.status || 500,
      message: err.message || '服务器内部错误'
    });
  }

  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
