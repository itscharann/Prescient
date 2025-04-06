import React from 'react';
import { WaitlistButton } from './WaitlistButton';
import WaitlistSection from './WaitlistSection';
import PrivateAlphaBadge from './PrivateAlphaBadge';

export function WaitlistUI() {
  return (
    <div className="space-y-12">
      {/* Floating waitlist button */}
      <WaitlistButton />
      
      {/* Hero section with waitlist CTA */}
      <section className="pb-12 pt-20 md:pt-24 lg:pt-32">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center text-center mb-10">
            <div className="mb-6">
              <PrivateAlphaBadge />
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-blue-900 mb-6">
              Understand Your Health Data
            </h1>
            <p className="text-xl text-blue-700 max-w-2xl mb-10">
              Upload your health reports and get AI-powered insights. No more confusion about your test results.
            </p>
            <button 
              onClick={() => document.querySelector<HTMLButtonElement>('.waitlist-trigger')?.click()}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-medium text-lg shadow-lg hover:shadow-xl transition-all duration-300"
            >
              Join Private Alpha
            </button>
          </div>
        </div>
      </section>
      
      {/* Features section with waitlist section integration */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-blue-900 mb-4">
              Why HealthSync AI?
            </h2>
            <p className="text-lg text-blue-700 max-w-3xl mx-auto">
              Our AI analyzes your health data to provide personalized insights and recommendations
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {/* Feature 1 */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-blue-900 mb-2">Instant Analysis</h3>
              <p className="text-blue-700">
                Get immediate insights on your health markers with actionable recommendations
              </p>
            </div>
            
            {/* Feature 2 */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-blue-900 mb-2">Track Progress</h3>
              <p className="text-blue-700">
                Monitor improvements in your health markers over time with easy-to-understand trends
              </p>
            </div>
            
            {/* Feature 3 */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-blue-900 mb-2">Community Support</h3>
              <p className="text-blue-700">
                Connect with others who share similar health concerns and learn from their experiences
              </p>
            </div>
          </div>
          
          <WaitlistSection className="max-w-4xl mx-auto" />
        </div>
      </section>
    </div>
  );
}