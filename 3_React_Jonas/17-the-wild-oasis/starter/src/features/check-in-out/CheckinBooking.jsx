import styled from "styled-components";
import BookingDataBox from "../../features/bookings/BookingDataBox";

import Row from "../../ui/Row";
import Heading from "../../ui/Heading";
import ButtonGroup from "../../ui/ButtonGroup";
import Button from "../../ui/Button";
import ButtonText from "../../ui/ButtonText";

import { useMoveBack } from "../../hooks/useMoveBack";
import { useBooking } from "../bookings/useBooking";
import Spinner from "../../ui/Spinner";
import Checkbox from "../../ui/Checkbox";
import { useEffect, useState } from "react";
import { useCheckin } from "./useCheckin";
import { useSettings } from "../settings/useSettings";
import { formatCurrency } from "../../utils/helpers";

const Box = styled.div`
  /* Box */
  background-color: var(--color-grey-0);
  border: 1px solid var(--color-grey-100);
  border-radius: var(--border-radius-md);
  padding: 2.4rem 4rem;
`;

function CheckinBooking() {
    const moveBack = useMoveBack();
    const [confirmPaid, setConfirmPaid] = useState(false);
    const [addBreakfast, setAddBreakfast] = useState(false);

    const { booking, isLoading } = useBooking();
    const { mutate: checkin, isLoading: isLoadingCheckin } = useCheckin();
    const { settings, isLoading: isLoadingSettings } = useSettings();

    useEffect(() => {
        setConfirmPaid(booking?.isPaid);
    }, [booking]);

    const {
        id: bookingId,
        numGuests,
        numNights,
        hasBreakfast,
        totalPrice,
        // guests,
    } = booking || {};

    const optinalBreakfastPrice = settings?.breakfastPrice * numNights * numGuests;
    const breakfast = {
        hasBreakfast: true,
        extrasPrice: optinalBreakfastPrice,
        totalPrice: totalPrice + optinalBreakfastPrice
    }

    function handleCheckin() {
        if (!confirmPaid) return;
        if (addBreakfast) {
            checkin(breakfast);
        } else {
            checkin({});
        }

    }



    if (isLoading || isLoadingSettings) return <Spinner />

    return (
        <>
            <Row type="horizontal">
                <Heading as="h1">Check in booking #{bookingId}</Heading>
                <ButtonText onClick={moveBack}>&larr; Back</ButtonText>
            </Row>

            <BookingDataBox booking={booking} />

            {hasBreakfast && (
                <Box>
                    <Checkbox id={"breakfast"} checked={addBreakfast}
                        onChange={() => {
                            setAddBreakfast((addBreakfast) => !addBreakfast)
                            setConfirmPaid(false);
                        }} >
                        Want to add breakfast for {formatCurrency(optinalBreakfastPrice)}?
                    </Checkbox>
                </Box>
            )}

            <Box>
                <Checkbox id={"confirm"} checked={confirmPaid} disabled={confirmPaid || isLoadingCheckin}
                    onChange={() => setConfirmPaid((confirmPaid) => !confirmPaid)} >
                    I confirm that {booking.guests.fullName} has paid the total amount of {optinalBreakfastPrice ? `${formatCurrency(totalPrice + optinalBreakfastPrice)}` : `${formatCurrency(totalPrice)}`}
                </Checkbox>
            </Box>

            <ButtonGroup>
                <Button disabled={!confirmPaid || isLoadingCheckin} onClick={handleCheckin}>Check in booking #{bookingId}</Button>
                <Button variation="secondary" onClick={moveBack}>
                    Back
                </Button>
            </ButtonGroup>
        </>
    );
}

export default CheckinBooking;
