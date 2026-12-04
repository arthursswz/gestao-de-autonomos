import { Router } from 'express';
import * as controller from '../controllers/apiController.js';

export const adminServices = Router();

adminServices.get('/', controller.getAdminServices);
adminServices.get('/:id', controller.getAdminService);
adminServices.post('/', controller.createService);
adminServices.patch('/:id', controller.updateService);
adminServices.patch('/:id/status', controller.setServiceStatus);
