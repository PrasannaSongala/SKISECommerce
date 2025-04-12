//src/services/emailService.ts

import AWS from 'aws-sdk';
import nodemailer from 'nodemailer';
import { BadRequestError } from 'utils/errors';
import { logger } from '../utils/logger';

const {
  SK_SES_ACCESS_KEY_ID,
  SK_SES_SECRET_ACCESS_KEY,
  SK_SES_REGION,
  SK_ENABLE_EMAIL,
  SK_EMAIL_SOURCE,
} = process.env;

interface SendTemplatedEmailConfig {
  toAddresses: string[];
}

interface SendAttachedEmailConfig {
  toAddresses: string[];
  ccAddresses?: string[];
  attachments: { filename: string; content: any }[]; // content should ideally be buffer
  subject: string;
  htmlString: string;
}

export async function sendTemplatedEmail(
  subjectTemplate: string,
  bodyTemplate: string,
  config: SendTemplatedEmailConfig,
) {
  if (SK_ENABLE_EMAIL !== 'true' || !SK_EMAIL_SOURCE) {
    return true;
  }
  try {
    AWS.config.update({
      region: SK_SES_REGION,
      accessKeyId: SK_SES_ACCESS_KEY_ID,
      secretAccessKey: SK_SES_SECRET_ACCESS_KEY,
    });
    const ses = new AWS.SES();
    // const sesParams = {
    //   Source: SK_EMAIL_SOURCE,
    //   Template: templateName,
    //   Destination: {
    //     ToAddresses: config.toAddresses,
    //   },
    //   TemplateData: JSON.stringify(params),
    // };
    const sesEmailParams = {
      Source: SK_EMAIL_SOURCE,
      Destination: {
        ToAddresses: config.toAddresses,
      },
      Message: {
        Body: {
          Html: {
            Charset: 'UTF-8',
            Data: bodyTemplate,
          },
        },
        Subject: {
          Charset: 'UTF-8',
          Data: subjectTemplate,
        },
      },
    };
    const emailPromise = ses.sendEmail(sesEmailParams).promise();
    return emailPromise;
  } catch (error) {
    logger.error(error);
    throw new BadRequestError(
      `Email couldn't be sent ${config.toAddresses.toString()}`,
    );
  }
  // ses.sendTemplatedEmail(sesParams);
}

export async function sendEmailWithAttachments(
  config: SendAttachedEmailConfig,
) {
  if (SK_ENABLE_EMAIL !== 'true' || !SK_EMAIL_SOURCE) {
    return true;
  }
  try {
    AWS.config.update({
      region: SK_SES_REGION,
      accessKeyId: SK_SES_ACCESS_KEY_ID,
      secretAccessKey: SK_SES_SECRET_ACCESS_KEY,
    });
    const ses = new AWS.SES();
    const transporter = nodemailer.createTransport({
      SES: ses,
    });
    const mailOptions = {
      from: SK_EMAIL_SOURCE,
      subject: config.subject,
      html: config.htmlString,
      to: config.toAddresses,
      cc: config.ccAddresses || [],
      attachments: config.attachments,
    };

    transporter.sendMail(mailOptions, () => {});
    return true;
  } catch (error) {
    logger.error(error);
    throw new BadRequestError(
      `Email couldn't be sent ${config.toAddresses.toString()}`,
    );
  }
}
