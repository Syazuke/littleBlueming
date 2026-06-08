"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Pencil, X } from "lucide-react";

const ProductCard = ({ item, isAdmin, handleEditClick }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPopUp, setIsPopUp] = useState(false);

  const handleWa = () => {
    const pesan = encodeURIComponent(
      `Halo Admin Little Blueming, saya tertarik untuk memesan buket ${item.name} ini. Apakah masih tersedia?`,
    );
    window.open(`https://wa.me/+6285188083810?text=${pesan}`);
  };

  const formattedPrice = item.price
    ? new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
      }).format(item.price)
    : "Harga belum disetel";

  return (
    <>
      <motion.div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => setIsPopUp(true)}
        whileHover={{
          y: -10,
          rotateY: 2,
          transition: { duration: 0.3 },
        }}
        style={{
          transformStyle: "preserve-3d",
          perspective: 1000,
        }}
        className="group/card relative bg-white rounded-3xl overflow-hidden shadow-xl hover:shadow-blue-500/20 transition-all flex flex-col h-full mx-1 my-2"
      >
        <div className="relative aspect-4/5 overflow-hidden bg-linear-to-br from-sky-50 to-blue-50">
          {isAdmin && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleEditClick(item);
              }}
              className="absolute top-3 right-3 z-30 bg-white/90 p-2.5 rounded-full shadow-lg hover:bg-blue-100 text-gray-700 hover:text-secondary transition-all border border-gray-100"
              title="Edit Produk (Admin)"
            >
              <Pencil className="w-5 h-5" />
            </button>
          )}

          <Image
            src={item.image}
            alt={item.name || "Gambar Buket Little Blueming"}
            width={400}
            height={500}
            priority
            className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-500"
          />

          <div
            className={`absolute inset-0 bg-linear-to-t from-black/60 via-black/0 to-black/0 transition-opacity duration-300 pointer-events-none ${
              isHovered ? "opacity-100" : "opacity-0"
            }`}
          ></div>
        </div>

        <div className="p-4 flex flex-col grow justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h3 className="text-gray-800 truncate font-semibold font-sans text-xl group-hover/card:text-secondary transition-colors">
              {item.name}
            </h3>
            <p className="text-gray-800 font-sans opacity-80 group-hover/card:text-secondary font-medium text-md">
              {formattedPrice}
            </p>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleWa();
            }}
            className="bg-secondary text-white rounded-xl font-medium px-4 py-2.5 w-full group-hover/card:bg-linear-to-r from-gray-400 to-secondary transition-colors shadow-md shadow-sky-200"
          >
            Lanjut ke WA
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {isPopUp && (
          <div
            onClick={() => setIsPopUp(false)}
            className="fixed inset-0 flex items-center justify-center z-50 bg-black/60 backdrop-blur-sm p-4 md:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl overflow-hidden shadow-2xl w-full max-w-md flex flex-col relative max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setIsPopUp(false)}
                className="absolute top-4 right-4 z-40 bg-white/80 backdrop-blur-md p-2 rounded-full text-gray-800 shadow-md hover:bg-red-50 hover:text-secondary transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="relative w-full aspect-square md:aspect-4/5 bg-sky-50">
                <Image
                  src={item.image}
                  alt="ini image"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="p-6 flex flex-col gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 font-sans mb-1">
                    {item.name}
                  </h2>
                  <p className="text-xl font-semibold text-secondary">
                    {formattedPrice}
                  </p>
                  <button
                    onClick={() => handleWa()}
                    className="mt-2 bg-secondary text-white rounded-xl font-semibold px-6 py-3.5 w-full hover:bg-blue-600 transition-colors shadow-lg shadow-sky-200 flex items-center justify-center gap-2"
                  >
                    Pesan Via WhatsApp
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ProductCard;
