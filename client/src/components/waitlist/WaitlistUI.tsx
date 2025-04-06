import React from 'react';
import { WaitlistButton } from './WaitlistButton';
import { PrivateAlphaBadge } from './PrivateAlphaBadge';
import { SocialLinks } from './SocialLinks';

export function WaitlistUI() {
  return (
    <>
      <WaitlistButton />
      <PrivateAlphaBadge />
      <SocialLinks />
    </>
  );
}