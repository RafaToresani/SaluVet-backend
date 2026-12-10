export const customSwaggerOptions = {
  customSiteTitle: 'Documentación API - SaluVet',
  customfavIcon: 'https://nestjs.com/img/logo-small.svg',
  customCssUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui.min.css',

  swaggerOptions: {
    persistAuthorization: true,

    docExpansion: 'none',
    displayRequestDuration: true,
    tryItOutEnabled: true,

    filter: true,
    tagsSorter: 'alpha',
    operationsSorter: 'alpha',
  },
};
