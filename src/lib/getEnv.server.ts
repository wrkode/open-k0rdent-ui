'use server';

import dotenv from 'dotenv';

dotenv.config();

export const getEnv = () => process.env;
