/** `name` is how the database spells it. `y` is where it sits on the X-ray figure, out of 640. */
export const departments = [
  { name: 'Neurology', label: 'Head', helps: 'Headaches that keep coming back, fits, numbness', y: 60 },
  { name: 'Cardiology', label: 'Chest', helps: 'Heart and blood pressure', y: 186 },
  { name: 'General Medicine', label: 'Stomach', helps: 'Fever, stomach trouble, or when you are not sure', y: 262 },
  { name: 'Radiography', label: 'Hand', helps: 'X-rays and scans a doctor has asked for', y: 350 },
  { name: 'Orthopedics', label: 'Knee', helps: 'Bones, joints and old injuries', y: 462 },
  { name: 'Dermatology', label: 'Skin', helps: 'Rashes, spots and itching', y: 215 },
  { name: 'Pediatrician', label: 'My child', helps: 'Babies, children and teenagers', y: 320 },
] as const

export type Department = (typeof departments)[number]

export const covers = ['NHIS', 'HMO', 'Private Insurance', 'Self Pay'] as const

/** Plain words for the department names the hospitals use. */
export const departmentTitle = (name: string) =>
  name === 'Pediatrician' ? 'Children' : name === 'Radiography' ? 'X-ray and scans' : name === 'Orthopedics' ? 'Bones and joints' : name === 'Dermatology' ? 'Skin' : name

export const naira = (amount: number) => `₦${amount.toLocaleString('en-NG')}`
