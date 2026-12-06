import { supabase } from './supabase';

export const VERIFICATION_FEE = 0;

type Field = { id: string; label: string; required?: boolean; textarea?: boolean };

export const VERIFICATION_FIELDS: Record<string, Field[]> = {
  property: [
    { id: 'landTitle', label: 'Land title / certificate number', required: true },
    { id: 'ownerName', label: 'Registered owner name', required: true },
    { id: 'lc1Name', label: 'LC1 chairperson name & contact', required: true },
    { id: 'surveyNumber', label: 'Survey / plot number' },
    { id: 'titleDocUrl', label: 'Title document link', required: true },
    { id: 'notes', label: 'Additional notes', textarea: true }
  ],
  rental: [
    { id: 'landlordName', label: 'Landlord / owner name', required: true },
    { id: 'landlordPhone', label: 'Landlord phone', required: true },
    { id: 'units', label: 'Number of units' },
    { id: 'proofUrl', label: 'Proof of ownership link', required: true },
    { id: 'notes', label: 'Additional notes', textarea: true }
  ],
  guesthouse: [
    { id: 'managerName', label: 'Manager / operator name', required: true },
    { id: 'managerPhone', label: 'Manager phone', required: true },
    { id: 'licenseNumber', label: 'Tourism licence number' },
    { id: 'rooms', label: 'Number of rooms' },
    { id: 'proofUrl', label: 'Proof link', required: true },
    { id: 'notes', label: 'Additional notes', textarea: true }
  ]
};

export function fieldsFor(type?: string) {
  return VERIFICATION_FIELDS[type || 'rental'] || VERIFICATION_FIELDS.rental;
}

export async function submitVerificationRequest(
  propertyId: string, brokerId: string, _propertyType: string, data: Record<string, string>
) {
  const { data: row, error } = await supabase.from('property_verification_requests').insert({
    property_id: propertyId, broker_id: brokerId, submitted_data: data,
    fee_amount: 0, fee_paid: true, status: 'pending'
  }).select().single();
  if (error) throw error;
  await supabase.from('properties').update({ verification_status: 'pending' }).eq('id', propertyId);
  return row;
}
