import React from "react";
import { useNavigate } from "react-router-dom";

const ProductCard = ({ id, title, price, discont_price, image }) => {
  const navigate = useNavigate();
  const hasDiscount = discont_price && discont_price < price;
  
  // Универсальная функция для получения URL изображения
  const getImageUrl = (imgPath) => {
    if (!imgPath) {
      return "https://via.placeholder.com/300x300/CCCCCC/666666?text=No+Image";
    }
    
    // Если это уже полный URL
    if (imgPath.startsWith('http')) {
      return imgPath;
    }
    
    // Для путей вроде "product_img/1.jpeg"
    if (imgPath.includes('product_img') || imgPath.includes('category_img')) {
      return `http://localhost:3333/${imgPath}`;
    }
    
    // Для assets
    return `http://localhost:3333${imgPath}`;
  };
  
  const imageUrl = getImageUrl(image);
  const discountPercentage = hasDiscount 
    ? Math.round(((price - discont_price) / price) * 100)
    : 0;

  return (
    <div 
      className="product-card"
      onClick={() => navigate(`/product/${id}`)}
      style={{
        border: "1px solid #e0e0e0",
        borderRadius: "12px",
        padding: "15px",
        margin: "10px",
        cursor: "pointer",
        width: "250px",
        textAlign: "center",
        transition: "transform 0.3s, box-shadow 0.3s",
        backgroundColor: "white"
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-5px)";
        e.currentTarget.style.boxShadow = "0 10px 25px rgba(0,0,0,0.1)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div style={{ 
        height: "200px", 
        overflow: "hidden", 
        marginBottom: "15px",
        borderRadius: "8px",
        position: "relative"
      }}>
        {hasDiscount && (
          <div style={{
            position: "absolute",
            top: "10px",
            left: "10px",
            backgroundColor: "#e53935",
            color: "white",
            padding: "4px 10px",
            borderRadius: "12px",
            fontSize: "12px",
            fontWeight: "bold",
            zIndex: "1"
          }}>
            -{discountPercentage}%
          </div>
        )}
        
        <img 
          src={imageUrl} 
          alt={title}
          style={{ 
            width: "100%", 
            height: "100%", 
            objectFit: "cover",
            transition: "transform 0.5s"
          }}
          onError={(e) => {
            e.target.src = "https://via.placeholder.com/300x300/CCCCCC/666666?text=No+Image";
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = "scale(1.05)";
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = "scale(1)";
          }}
        />
      </div>
      
      <h4 style={{ 
        fontSize: "16px", 
        marginBottom: "12px",
        minHeight: "48px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#333",
        fontWeight: "600"
      }}>
        {title}
      </h4>
      
      <div style={{ marginBottom: "15px" }}>
        {hasDiscount ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
            <span style={{ 
              textDecoration: "line-through", 
              color: "#888", 
              fontSize: "14px"
            }}>
              ${price}
            </span>
            <span style={{ 
              color: "#e53935", 
              fontWeight: "bold",
              fontSize: "18px"
            }}>
              ${discont_price}
            </span>
          </div>
        ) : (
          <span style={{ 
            fontWeight: "bold",
            fontSize: "18px",
            color: "#333"
          }}>
            ${price}
          </span>
        )}
      </div>
      
      <button
        style={{
          backgroundColor: "#4CAF50",
          color: "white",
          border: "none",
          padding: "10px 20px",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "14px",
          width: "100%",
          transition: "background-color 0.2s",
          fontWeight: "600"
        }}
        onClick={(e) => {
          e.stopPropagation();
          console.log("Add to cart:", { id, title });
        }}
        onMouseEnter={(e) => {
          e.target.style.backgroundColor = "#45a049";
        }}
        onMouseLeave={(e) => {
          e.target.style.backgroundColor = "#4CAF50";
        }}
      >
        Add to Cart
      </button>
    </div>
  );
};

export default ProductCard;