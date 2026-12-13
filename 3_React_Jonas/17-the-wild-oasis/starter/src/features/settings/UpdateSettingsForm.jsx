import Form from '../../ui/Form';
import FormRow from '../../ui/FormRow';
import Input from '../../ui/Input';
import { useSettings } from './useSettings';
import Spinner from '../../ui/Spinner';
import { useEditSettings } from './useEditSettings';

function UpdateSettingsForm() {

  const { settings: {
    minBookingLength,
    maxBookingLength,
    minGuestsPerBooking,
    breakfastPrice
  } = {}, isLoading, error } = useSettings();

  const { editSettings, isEditing } = useEditSettings();

  if (isLoading) return <Spinner />;
  if (error) return <div>{error.message}</div>;

  let handleBlur = (e, filed) => {
    e.preventDefault();

    let value = e.target.value;
    if (!value) return;

    editSettings({
      [filed]: value,
    })
  }


  return (
    <Form>
      <FormRow label='Minimum nights/booking'>
        <Input type='number' id='min-nights' defaultValue={minBookingLength}
          onBlur={(e) => handleBlur(e, 'minBookingLength')} disabled={isEditing} />
      </FormRow>

      <FormRow label='Maximum nights/booking'>
        <Input type='number' id='max-nights' defaultValue={maxBookingLength} 
          onBlur={(e) => handleBlur(e, 'maxBookingLength')} disabled={isEditing}/>
      </FormRow>

      <FormRow label='Maximum guests/booking'>
        <Input type='number' id='max-guests' defaultValue={minGuestsPerBooking} 
          onBlur={(e) => handleBlur(e, 'minGuestsPerBooking')} disabled={isEditing}/>
      </FormRow>

      <FormRow label='Breakfast price'>
        <Input type='number' id='breakfast-price' defaultValue={breakfastPrice} 
          onBlur={(e) => handleBlur(e, 'breakfastPrice')} disabled={isEditing}/>
      </FormRow>
    </Form>
  );
}

export default UpdateSettingsForm;
