import * as AWS from 'aws-sdk';
import { BadRequestError } from 'utils/errors';
import config from 'config';
import { logger } from '../utils/logger';

const {
  SK_SNS_ACCESS_KEY_ID,
  SK_SNS_SECRET_ACCESS_KEY,
  SK_SNS_REGION,
  SK_ENABLE_OTP,
  SK_ENABLE_ORDER_SMS,
} = process.env;

export async function sendTransactionalSMS(
  mobileNumber: string,
  message: string,
  isPromotional: boolean = false,
  enable: string = SK_ENABLE_ORDER_SMS || '',
) {
  if (SK_ENABLE_OTP !== 'true' || enable !== 'true') {
    return true;
  }
  const params = {
    Message: message,
    PhoneNumber: `+91${mobileNumber}`,
    MessageAttributes: {
      'AWS.SNS.SMS.SenderID': {
        DataType: 'String',
        StringValue: 'SRIKNY',
      },
    },
  };
  try {
    AWS.config.update({
      region: SK_SNS_REGION,
      accessKeyId: SK_SNS_ACCESS_KEY_ID,
      secretAccessKey: SK_SNS_SECRET_ACCESS_KEY,
    });
    const sns = new AWS.SNS({ apiVersion: '2010-03-31' });
    const setSMSTypePromise = sns
      .setSMSAttributes({
        attributes: {
          DefaultSMSType: isPromotional ? 'Promotional' : 'Transactional',
        },
      })
      .promise();
    await setSMSTypePromise;
    const publishTextPromise = sns.publish(params).promise();
    await publishTextPromise;
    return true;
  } catch (error) {
    logger.error(error);
    // return true;
    throw new BadRequestError(`SMS couldn't be sent for ${mobileNumber}`);
  }
}

export async function subscribeToPromotionalSms(mobileNumber: string) {
  try {
    AWS.config.update({
      region: SK_SNS_REGION,
      accessKeyId: SK_SNS_ACCESS_KEY_ID,
      secretAccessKey: SK_SNS_SECRET_ACCESS_KEY,
    });
    const sns = new AWS.SNS({ apiVersion: '2010-03-31' });
    const params = {
      Protocol: 'sms' /* required */,
      TopicArn: config.SK_PROMOTIONAL_SMS_ARN /* required */,
      Endpoint: `+91${mobileNumber}`,
    };

    return new Promise((res, rej) => {
      sns.subscribe(params, (err, data) => {
        if (err) {
          rej(err);
        }
        // an error occurred
        else {
          res(data);
        } // successful response
      });
    });
  } catch (error) {
    logger.error(error);
    throw new BadRequestError(`Subscription failed for ${mobileNumber}`);
  }
}

export async function publishSMSToTopic(message: string) {
  try {
    AWS.config.update({
      region: SK_SNS_REGION,
      accessKeyId: SK_SNS_ACCESS_KEY_ID,
      secretAccessKey: SK_SNS_SECRET_ACCESS_KEY,
    });
    const sns = new AWS.SNS({ apiVersion: '2010-03-31' });
    const params = {
      Message: message,
      MessageAttributes: {
        'AWS.SNS.SMS.SenderID': {
          DataType: 'String',
          StringValue: 'SRIKNY',
        },
      },
      TopicArn: config.SK_PROMOTIONAL_SMS_ARN /* required */,
    };
    return new Promise((res, rej) => {
      sns.publish(params, (err, data) => {
        if (err) {
          rej(err);
        } // an error occurred
        else {
          res(data);
        } // successful response
      });
    });
  } catch (error) {
    logger.error(error);
    throw new BadRequestError('Failed to send bulk SMS');
  }
}
