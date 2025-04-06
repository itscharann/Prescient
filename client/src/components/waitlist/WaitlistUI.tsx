import React from 'react';
import { WaitlistButton } from './WaitlistButton';
import { InviteCodeInput } from './InviteCodeInput';
import { PrivateAlphaBadge } from './PrivateAlphaBadge';

export function WaitlistUI() {
  return (
    <>
      <PrivateAlphaBadge />
      <WaitlistButton />
      <InviteCodeInput />
    </>
  );
}