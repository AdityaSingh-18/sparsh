"use client";

import {
  Check,
  IndianRupee,
  Loader2,
  MapPin,
  PartyPopper,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import type {
  Dispatch,
  SetStateAction,
} from "react";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  PARTY_VENUES,
  type PartyMenuCategory,
  type PartyMenuResponse,
  type PartySelectedMenu,
} from "@/lib/partyBooking";

type PartyBookingFieldsProps = {
  partyGuests: string;
  setPartyGuests: (
    value: string,
  ) => void;

  partyVenue: string;
  setPartyVenue: (
    value: string,
  ) => void;

  partyOccasion: string;
  setPartyOccasion: (
    value: string,
  ) => void;

  partyPricePerHead: number;
  setPartyPricePerHead: (
    value: number,
  ) => void;

  partySelectedMenu:
    PartySelectedMenu;
  setPartySelectedMenu: Dispatch<
    SetStateAction<PartySelectedMenu>
  >;
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#b89565] focus:bg-white focus:ring-2 focus:ring-[#b89565]/10";

const formatCurrency = (
  value: number,
) =>
  new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    },
  ).format(
    Number(value || 0),
  );

export default function PartyBookingFields({
  partyGuests,
  setPartyGuests,
  partyVenue,
  setPartyVenue,
  partyOccasion,
  setPartyOccasion,
  partyPricePerHead,
  setPartyPricePerHead,
  partySelectedMenu,
  setPartySelectedMenu,
}: PartyBookingFieldsProps) {
  const [
    categories,
    setCategories,
  ] = useState<
    PartyMenuCategory[]
  >([]);

  const [
    isLoading,
    setIsLoading,
  ] = useState(true);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  useEffect(() => {
    const controller =
      new AbortController();

    const loadPartyMenu =
      async () => {
        setIsLoading(true);
        setErrorMessage("");

        try {
          const response =
            await fetch(
              "/api/party-menu",
              {
                cache:
                  "no-store",
                signal:
                  controller.signal,
              },
            );

          const result =
            (await response.json()) as PartyMenuResponse;

          if (
            !response.ok ||
            !result.success
          ) {
            throw new Error(
              result.error ||
                "Failed to load the party menu.",
            );
          }

          const activeCategories =
            (
              Array.isArray(
                result.categories,
              )
                ? result.categories
                : []
            ).filter(
              (
                category,
              ) =>
                category.isActive,
            );

          setCategories(
            activeCategories,
          );

          if (
            Number(
              partyPricePerHead ||
                0,
            ) <= 0
          ) {
            setPartyPricePerHead(
              Number(
                result.pricePerHead ||
                  0,
              ),
            );
          }
        } catch (error) {
          if (
            error instanceof
              DOMException &&
            error.name ===
              "AbortError"
          ) {
            return;
          }

          console.error(
            "Party menu load error:",
            error,
          );

          setCategories([]);

          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Failed to load the party menu.",
          );
        } finally {
          if (
            !controller.signal
              .aborted
          ) {
            setIsLoading(
              false,
            );
          }
        }
      };

    void loadPartyMenu();

    return () =>
      controller.abort();
  }, [
    partyPricePerHead,
    setPartyPricePerHead,
  ]);

  const totalSelected =
    useMemo(
      () =>
        Object.values(
          partySelectedMenu,
        ).reduce(
          (
            total,
            items,
          ) =>
            total +
            (Array.isArray(
              items,
            )
              ? items.length
              : 0),
          0,
        ),
      [partySelectedMenu],
    );

  const partyAmount =
    Math.max(
      Number(
        partyGuests || 0,
      ),
      0,
    ) *
    Math.max(
      Number(
        partyPricePerHead ||
          0,
      ),
      0,
    );

  const toggleItem = (
    category:
      PartyMenuCategory,
    item: string,
  ) => {
    setPartySelectedMenu(
      (previous) => {
        const current =
          Array.isArray(
            previous[
              category
                .categoryName
            ],
          )
            ? previous[
                category
                  .categoryName
              ]
            : [];

        if (
          current.includes(
            item,
          )
        ) {
          return {
            ...previous,
            [category.categoryName]:
              current.filter(
                (
                  selectedItem,
                ) =>
                  selectedItem !==
                  item,
              ),
          };
        }

        if (
          current.length >=
          category.maxSelection
        ) {
          return previous;
        }

        return {
          ...previous,
          [category.categoryName]:
            [
              ...current,
              item,
            ],
        };
      },
    );
  };

  return (
    <div className="space-y-6 rounded-2xl border border-[#eadbc4] bg-[#fffdf9] p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#8c6b3f]">
          <PartyPopper
            size={20}
          />
        </div>

        <div>
          <h3 className="font-bold text-[#0F2C23]">
            Party details
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Add the guest count, select the resort area and customize the menu.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Number of guests{" "}
            <span className="text-red-500">
              *
            </span>
          </label>

          <div className="relative">
            <Users
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="number"
              min={1}
              step={1}
              value={
                partyGuests
              }
              onChange={(
                event,
              ) =>
                setPartyGuests(
                  event.target
                    .value,
                )
              }
              placeholder="50"
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Venue / area{" "}
            <span className="text-red-500">
              *
            </span>
          </label>

          <div className="relative">
            <MapPin
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <select
              value={
                partyVenue
              }
              onChange={(
                event,
              ) =>
                setPartyVenue(
                  event.target
                    .value,
                )
              }
              className={`${inputClass} pl-10`}
            >
              <option value="">
                Select venue /
                area
              </option>

              {PARTY_VENUES.map(
                (venue) => (
                  <option
                    key={
                      venue
                    }
                    value={
                      venue
                    }
                  >
                    {venue}
                  </option>
                ),
              )}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Occasion
          </label>

          <input
            type="text"
            value={
              partyOccasion
            }
            onChange={(
              event,
            ) =>
              setPartyOccasion(
                event.target
                  .value,
              )
            }
            placeholder="Birthday, anniversary..."
            className={
              inputClass
            }
          />
        </div>
      </div>

      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <IndianRupee
                size={17}
                className="text-emerald-700"
              />

              <p className="text-sm font-bold text-emerald-800">
                Party pricing
              </p>
            </div>

            <p className="mt-1 text-xs text-emerald-700/70">
              The price comes from Party Menu Settings and cannot be changed inside the booking.
            </p>
          </div>

          <div className="sm:text-right">
            {isLoading ? (
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-500">
                <Loader2
                  size={15}
                  className="animate-spin"
                />
                Loading price...
              </div>
            ) : (
              <>
                <p className="text-xl font-bold text-[#0F2C23]">
                  {formatCurrency(
                    partyPricePerHead,
                  )}
                  <span className="ml-1 text-xs font-semibold text-gray-400">
                    / head
                  </span>
                </p>

                <p className="mt-1 text-xs font-bold text-emerald-700">
                  {Number(
                    partyGuests ||
                      0,
                  ).toLocaleString(
                    "en-IN",
                  )}{" "}
                  guests ={" "}
                  {formatCurrency(
                    partyAmount,
                  )}
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
        <div className="flex flex-col gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <UtensilsCrossed
                size={17}
                className="text-[#b89565]"
              />

              <h4 className="font-bold text-[#0F2C23]">
                Party menu
              </h4>
            </div>

            <p className="mt-1 text-xs text-gray-400">
              Select up to the allowed number of items from each category.
            </p>
          </div>

          <span className="w-fit rounded-full bg-[#0F2C23] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-white">
            {totalSelected}{" "}
            selected
          </span>
        </div>

        {isLoading ? (
          <div className="flex min-h-[190px] items-center justify-center gap-2 text-sm font-medium text-gray-500">
            <Loader2
              size={19}
              className="animate-spin text-[#0F2C23]"
            />
            Loading menu...
          </div>
        ) : errorMessage ? (
          <div className="px-5 py-10 text-center text-sm text-red-500">
            {errorMessage}
          </div>
        ) : categories.length ===
          0 ? (
          <div className="px-5 py-10 text-center text-sm text-gray-400">
            No active Party Menu categories are configured.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-px bg-gray-100 lg:grid-cols-2">
            {categories.map(
              (
                category,
              ) => {
                const selected =
                  partySelectedMenu[
                    category
                      .categoryName
                  ] || [];

                const limitReached =
                  selected.length >=
                  category.maxSelection;

                return (
                  <div
                    key={
                      category.id
                    }
                    className="bg-white p-5"
                  >
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div>
                        <h5 className="font-serif text-lg font-bold text-[#0F2C23]">
                          {
                            category.categoryName
                          }
                        </h5>

                        <p className="mt-0.5 text-xs font-semibold text-[#8c6b3f]">
                          Select maximum{" "}
                          {
                            category.maxSelection
                          }
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          limitReached
                            ? "bg-[#0F2C23] text-white"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {
                          selected.length
                        }
                        /
                        {
                          category.maxSelection
                        }
                      </span>
                    </div>

                    <div className="space-y-2">
                      {category.items.map(
                        (
                          item,
                        ) => {
                          const isSelected =
                            selected.includes(
                              item,
                            );

                          const disabled =
                            !isSelected &&
                            limitReached;

                          return (
                            <button
                              key={
                                item
                              }
                              type="button"
                              disabled={
                                disabled
                              }
                              onClick={() =>
                                toggleItem(
                                  category,
                                  item,
                                )
                              }
                              className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                                isSelected
                                  ? "border-[#b89565] bg-[#fff8ed] text-[#0F2C23]"
                                  : disabled
                                    ? "cursor-not-allowed border-gray-100 bg-gray-50 text-gray-300"
                                    : "border-gray-200 bg-white text-gray-600 hover:border-[#b89565]/60 hover:bg-[#fffaf5]"
                              }`}
                            >
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                                  isSelected
                                    ? "border-[#0F2C23] bg-[#0F2C23] text-white"
                                    : "border-gray-300 bg-white text-transparent"
                                }`}
                              >
                                <Check
                                  size={12}
                                  strokeWidth={3}
                                />
                              </span>

                              <span className="min-w-0 break-words">
                                {item}
                              </span>
                            </button>
                          );
                        },
                      )}
                    </div>
                  </div>
                );
              },
            )}
          </div>
        )}
      </div>
    </div>
  );
}