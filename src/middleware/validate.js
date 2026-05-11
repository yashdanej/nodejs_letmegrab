export const validate = (schema, type = "body") => (req, res, next) => {
    const data = req[type];
    console.log("wdwdwd", data);
    
  const { error } = schema.validate(data || {}, {
    abortEarly: false,
  });

  if (error) {
    error.statusCode = 422;
    error.message = "Validation error";
    error.error = error.details.map((err) => err.message);

    return next(error);
  }

  next();
};
