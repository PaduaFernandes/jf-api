import Stock from "../models/Stock";
import Product from "../models/Product";

class StockController {
    async store(request, response) {
        const { productId } = request.params;
        const { quantity } = request.body;
        const product = await Product.findByPk(productId);
        if (!product) {
            return response.status(404).json({ error: "Product not found" });
        }
        const stock = await Stock.create({ product_id: productId, quantity });
        return response.json(stock);

    }
    async update(request, response) {
        const { id } = request.params;
        const { quantity } = request.body;
        const stock = await Stock.findByPk(id);
        if (!stock) {
            return response.status(404).json({ error: "Stock not found" });
        }
        stock.quantity = quantity;
        await stock.save();
        return response.json(stock);
    }
    async show(request, response) {
        const { id } = request.params;
        const stock = await Stock.findByPk(id, {
            include: [{
                model: Product,
                as: "product"
            }]
        });
        if(!stock) {
            return response.status(404).json({error: "Stock not found"});
        }
        return response.json(stock);
    }
    async index(request, response) {
        const stocks = await Stock.findAll({
            include: [{ model: Product, 
            as: "product" }]
        });
        return response.json(stocks);
    }
}

export default new StockController();