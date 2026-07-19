// server/src/utils/fileHelper.ts
import fs from 'fs';
import path from 'path';

export const renameFileWithInitials = (
  file: Express.Multer.File,
  profile: { firstName: string; middleName?: string | null; lastName: string },
  docType: string
): string => {
  try {
    // Debugging Logs (Check your terminal when you upload!)
    console.log("--- DEBUG: Renaming File ---");
    console.log("Input Names:", profile.firstName, profile.middleName, profile.lastName);

    // 1. Extract First Name Initial (Take only 1st char)
    const f = profile.firstName && profile.firstName.trim() !== "" 
      ? profile.firstName.trim().substring(0, 1).toUpperCase() 
      : 'X';

    // 2. Extract Middle Name Initial
    let m = '';
    if (profile.middleName && profile.middleName.trim() !== "") {
      m = profile.middleName.trim().substring(0, 1).toUpperCase();
    }

    // 3. Extract Last Name Initial (CRITICAL FIX: substring(0,1) takes only 'S' from 'Sharma')
    const l = profile.lastName && profile.lastName.trim() !== "" 
      ? profile.lastName.trim().substring(0, 1).toUpperCase() 
      : 'X';

    // 4. Construct Initials String (Format: A_K_S)
    const initials = m ? `${f}_${m}_${l}` : `${f}_${l}`;
    console.log("Generated Initials:", initials);

    // 5. Create New Filename
    const fileExt = path.extname(file.originalname);
    const uniqueSuffix = Date.now().toString().slice(-6); // Timestamp for uniqueness
    const newFilename = `${initials}_${docType}_${uniqueSuffix}${fileExt}`;
    
    console.log("Final Filename:", newFilename);

    // 6. Rename the file on the hard drive
    const oldPath = file.path;
    const dir = path.dirname(oldPath);
    const newPath = path.join(dir, newFilename);

    if (fs.existsSync(oldPath)) {
      fs.renameSync(oldPath, newPath);
    } else {
      console.error("Error: Could not find original file to rename.");
      return file.path; // Fail safe
    }

    // 7. Return the new path for the database
    return `uploads/${newFilename}`;

  } catch (error) {
    console.error("Error in renameFileWithInitials:", error);
    return file.path; // Return original path if it fails
  }
};