// src/repositories/contactus.repository.ts

import { Service } from 'typedi';
import { HttpException } from '../exceptions/HttpException';
import ContactUs from '@/models/contactus';
import { CreateContactUsDto, UpdateContactUsDto } from '@/dtos/contactus.dto';
import { Op } from 'sequelize';

@Service()
export class ContactUsRepository {

  // Fetch all messages (sorted newest first)
  public async getAllMessages(): Promise<ContactUs[]> {
    try {
      return await ContactUs.findAll({
        order: [['createdAt', 'DESC']],
      });
    } catch (error) {
      throw new HttpException(500, `Error retrieving messages: ${error.message}`);
    }
  }

  // ✅ Fetch active queries by locationId (not closed or resolved)
  public async getActiveQueries(locationId: number): Promise<ContactUs[]> {
    try {
      return await ContactUs.findAll({
        where: {
          locationId,
          status: {
            [Op.notIn]: ['closed', 'resolved'],
          },
        },
        order: [['createdAt', 'DESC']],
      });
    } catch (error) {
      throw new HttpException(500, `Error retrieving active queries: ${error.message}`);
    }
  }

  // ✅ Fetch closed/resolved queries by locationId
  public async getClosedQueries(locationId: number): Promise<ContactUs[]> {
    try {
      return await ContactUs.findAll({
        where: {
          locationId,
          status: {
            [Op.in]: ['closed', 'resolved'],
          },
        },
        order: [['createdAt', 'DESC']],
      });
    } catch (error) {
      throw new HttpException(500, `Error retrieving closed queries: ${error.message}`);
    }
  }

  // Get a single message by ID
  public async getMessageById(id: number): Promise<ContactUs> {
    try {
      const message = await ContactUs.findByPk(id);
      if (!message) throw new HttpException(404, 'Message not found');
      return message;
    } catch (error) {
      throw new HttpException(500, `Error retrieving message: ${error.message}`);
    }
  }

  // Create a new message
  public async createMessage(data: CreateContactUsDto): Promise<ContactUs> {
    try {
      const newMessage = await ContactUs.create({
        name: data.name,
        email: data.email,
        message: data.message,
        status: data.status ?? 'new',
        note: data.note,
        locationId: data.locationId,
      });
      return newMessage;
    } catch (error) {
      throw new HttpException(400, `Error creating message: ${error.message}`);
    }
  }

  // Update a message
  public async updateMessageById(id: number, data: UpdateContactUsDto): Promise<ContactUs> {
    try {
      const message = await this.getMessageById(id);
      await message.update(data);
      return await message.reload();
    } catch (error) {
      throw new HttpException(400, `Error updating message: ${error.message}`);
    }
  }

  // Delete a message
  public async deleteMessageById(id: number): Promise<{ message: string }> {
    try {
      const message = await this.getMessageById(id);
      await message.destroy();
      return { message: 'Message deleted successfully' };
    } catch (error) {
      throw new HttpException(500, `Error deleting message: ${error.message}`);
    }
  }
}
