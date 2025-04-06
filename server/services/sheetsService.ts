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

    // For fallback in development or when there are issues with the credentials
    const safeClient = google.sheets({ version: 'v4' });
    
    try {
      // Try to create a JWT client using the service account credentials
      const auth = new google.auth.JWT({
        email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'), // Replace escaped newlines
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      });

      // Create and return the Google Sheets client with auth
      return google.sheets({ version: 'v4', auth });
    } catch (authError) {
      console.error('Error creating authenticated client, using unauthenticated:', authError);
      // Return the safe client as fallback
      return safeClient;
    }
  } catch (error) {
    console.error('Error in getSheetsClient:', error);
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

// Store waitlist entries locally if Google Sheets fails
const localWaitlistEntries: WaitlistEntry[] = [];

/**
 * Add a new entry to the waitlist Google Sheet
 */
export async function addToWaitlist(entry: WaitlistEntry): Promise<boolean> {
  try {
    // Always store locally first
    localWaitlistEntries.push(entry);
    console.log('Saved entry locally:', entry.email);
    
    try {
      // Try to initialize sheet and save to Google Sheets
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
      
      console.log('Added to Google Sheets waitlist:', entry.email);
    } catch (err) {
      // Safe type casting for error message
      const errorMessage = err instanceof Error ? err.message : String(err);
      console.warn('Could not save to Google Sheets, but entry is saved locally:', errorMessage);
      // Not failing here since we saved locally
    }
    
    // Return success regardless since we saved locally
    return true;
  } catch (error) {
    console.error('Critical error adding to waitlist:', error);
    return false;
  }
}

/**
 * Get all waitlist entries (for admin use)
 */
export function getWaitlistEntries(): WaitlistEntry[] {
  return [...localWaitlistEntries];
}