import Sequelize, { Model } from "sequelize";

class Stock extends Model {
    static init(sequelize) {
        super.init(
            {
                product_id: {
                    type: Sequelize.INTEGER,
                    allowNull: false,
                },
                quantity: {
                    type: Sequelize.INTEGER,
                    defaultValue: 0,
                },
            },
            {
                sequelize, modelName: "Stock",
                tableName: "stocks",
                timestamps: true,
            }
        );
        return this; 
    }
    static associate(models) {
        this.belongsTo(models.Product, {
            foreignKey: "product_id",
            as: "product" 
        });
    }
}

export default Stock;