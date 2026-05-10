import React, { useState } from 'react';
import { HormoneCycle } from './HormoneCycle';
import { ProteinEssentials } from './ProteinEssentials';
import { DiscoverySuite } from './DiscoverySuite';
import { MasterShoppingList, ShoppingItem } from './MasterShoppingList';
import { CalculatorTools } from './CalculatorTools';
import { PantryNotepad } from './PantryNotepad';
import { GoogleCalendar } from './GoogleCalendar';
import { useUserData } from '../hooks/useUserData';

export function Dashboard() {
  const { 
    items, 
    setItems, 
    notes, 
    setNotes, 
    periodStartDate, 
    setPeriodStartDate, 
    cycleLength, 
    setCycleLength, 
    saveToFirestore, 
    isLoaded 
  } = useUserData();

  const handleAddItems = (newItems: ShoppingItem[]) => {
    let combined = [...items, ...newItems];
    const unique = Array.from(new Map(combined.map(row => [row.item.toLowerCase().trim(), row])).values());
    combined = unique.sort((a, b) => a.item.localeCompare(b.item));
    setItems(combined);
    saveToFirestore(combined, notes, periodStartDate, cycleLength);
  };

  const handleUpdateItems = (newItems: ShoppingItem[]) => {
    setItems(newItems);
    saveToFirestore(newItems, notes, periodStartDate, cycleLength);
  };

  const handleUpdateNotes = (newNotes: string) => {
    setNotes(newNotes);
    saveToFirestore(items, newNotes, periodStartDate, cycleLength);
  };

  const handleUpdateCycle = (newStart: string, newLength: number) => {
    setPeriodStartDate(newStart);
    setCycleLength(newLength);
    saveToFirestore(items, notes, newStart, newLength);
  };

  if (!isLoaded) return null;

  return (
    <div className="min-h-screen pb-20 text-brand-text">
      <div className="max-w-[1280px] mx-auto px-6 py-12">
        <header className="mb-8">
          <h1 className="text-3xl tracking-wide font-light mb-1 text-brand-text">Good evening, Brie 🌿</h1>
        </header>

        <hr />

        <HormoneCycle 
          periodStartDate={periodStartDate} 
          cycleLength={cycleLength} 
          onUpdateCycle={handleUpdateCycle} 
        />

        <hr />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-10">
            <DiscoverySuite onExtract={handleAddItems} />
          </div>
          
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-10">
            <ProteinEssentials />
            
            {/* Utility Row above Shopping List */}
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                <div className="md:col-span-8">
                  <PantryNotepad initialNotes={notes} onSave={handleUpdateNotes} />
                </div>
                <div className="md:col-span-4">
                  <CalculatorTools />
                </div>
              </div>
              
              <div className="w-full">
                <GoogleCalendar periodStartDate={periodStartDate} cycleLength={cycleLength} />
              </div>
            </div>

            <MasterShoppingList items={items} onUpdateItems={handleUpdateItems} />
          </div>
        </div>

      </div>
    </div>
  );
}
