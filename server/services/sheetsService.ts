import { google, sheets_v4 } from 'googleapis';

// Spreadsheet ID from the user's URL
const SPREADSHEET_ID = '1_BYLxlJp6dAy4jlGqm9xxmTdpakiTyz5ms3QcRm_cQo';
const SHEET_NAME = 'Waitlist';

/**
 * Interface for waitlist entry
 */
export interface WaitlistEntry {
  email: string;
  timestamp: string;
  ipAddress: string;
}

/**
 * Create a Google Sheets client using service account credentials
 */
async function getSheetsClient(): Promise<sheets_v4.Sheets> {
  try {
    // Check if we have the required credentials in environment variables
    if (!process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY) {
      console.error('Missing Google API credentials in environment variables');
      throw new Error('Google API credentials not configured');
    }

    console.log('Using service account email:', process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL);
    
    // Properly create JWT client with service account
    const privateKey = process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n');
    
    const auth = new google.auth.JWT({
      email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: privateKey,
      scopes: ['https://www.googleapis.com/auth/spreadsheets']
    });
    
    // Create sheets client with auth
    const sheets = google.sheets({
      version: 'v4',
      auth
    });
    
    // Log successful client creation
    console.log('Google Sheets client created successfully');
    
    return sheets;
  } catch (error) {
    console.error('Error creating Google Sheets client:', error);
    throw error;
  }
}

/**
 * Initialize the Google Sheets for waitlist if it doesn't exist yet
 */
export async function initializeWaitlistSheet(): Promise<void> {
  try {
    const sheets = await getSheetsClient();
    
    // Check if the sheet exists already
    const response = await sheets.spreadsheets.get({
      spreadsheetId: SPREADSHEET_ID,
    });
    
    const sheetExists = response.data.sheets?.some(
      sheet => sheet.properties?.title === SHEET_NAME
    );
    
    if (!sheetExists) {
      // Add the waitlist sheet if it doesn't exist
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId: SPREADSHEET_ID,
        requestBody: {
          requests: [
            {
              addSheet: {
                properties: {
                  title: SHEET_NAME,
                },
              },
            },
          ],
        },
      });
      
      // Add header row
      await sheets.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: `${SHEET_NAME}!A1:C1`,
        valueInputOption: 'RAW',
        requestBody: {
          values: [['Timestamp (CET)', 'Email', 'IP Address']],
        },
      });
      
      console.log('Waitlist sheet initialized successfully');
    }
  } catch (error) {
    console.error('Error initializing waitlist sheet:', error);
  }
}

/**
 * Add a new entry to the waitlist Google Sheet
 */
export async function addToWaitlist(entry: WaitlistEntry): Promise<boolean> {
  try {
    // Initialize sheet if it doesn't exist
    await initializeWaitlistSheet();
    
    const sheets = await getSheetsClient();
    
    // Append the new entry
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: `${SHEET_NAME}!A:C`,
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      requestBody: {
        values: [[entry.timestamp, entry.email, entry.ipAddress]],
      },
    });
    
    console.log('Added to waitlist:', entry.email);
    return true;
  } catch (error) {
    console.error('Error adding to waitlist:', error);
    return false;
  }
}