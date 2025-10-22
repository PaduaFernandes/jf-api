import * as Yup from "yup";
import Order from "../schemas/Order";
import Product from "../models/Product";
import Category from "../models/Category";
import User from "../models/User";

class OrderController {
  async store(request, response) {
    const schema = Yup.object().shape({
      products: Yup.array()
        .required()
        .of(
          Yup.object().shape({
            id: Yup.number().required(),
            quantity: Yup.number().required(),
          })
        ),
    });

    try {
      schema.validateSync(request.body, { abortEarly: false });
    } catch (err) {
      return response.status(400).json({ error: err.errors });
    }

    const { products } = request.body;

    if (!products || products.length === 0) {
      return response
        .status(400)
        .json({ error: "Products array cannot be empty." });
    }

    const productsIds = products.map((product) => product.id);

    const findProducts = await Product.findAll({
      where: {
        id: productsIds,
      },
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["name"],
        },
      ],
    });

    const formattedProducts = findProducts
      .map((product) => {
        const productIndex = products.findIndex(
          (item) => item.id === product.id
        );

        if (productIndex === -1) {
          return null; // Produto não encontrado
        }

        return {
          id: product.id,
          name: product.name,
          category: product.category ? product.category.name : "Sem categoria",
          price: product.price,
          url: product.url,
          quantity: products[productIndex].quantity,
        };
      })
      .filter(Boolean);

    const order = {
      user: {
        id: request.userId,
        name: request.userName,
      },
      products: formattedProducts,
      status: "Pedido realizado",
    };

    try {
      const createdOrder = await Order.create(order);
      return response.status(201).json(createdOrder);
    } catch (error) {
      console.error("Error creating order:", error);
      return response.status(500).json({ error: "Internal server error" });
    }
  }

  async index(request, response) {
    try {
      const orders = await Order.find();
      return response.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      return response.status(500).json({ error: "Internal server error" });
    }
  }

  async update(request, response) {
    const schema = Yup.object({
      status: Yup.string().required(),
    });

    try {
      schema.validateSync(request.body, { abortEarly: false });
    } catch (err) {
      return response.status(400).json({ error: err.errors });
    }

    const user = await User.findByPk(request.userId);

    if (!user || !user.admin) {
      return response.status(401).json({ message: "Unauthorized" });
    }

    const { id } = request.params;
    const { status } = request.body;

    try {
      await Order.updateOne({ _id: id }, { status });
      return response.json({ message: "Status updated successfully" });
    } catch (err) {
      return response.status(400).json({ error: err.message });
    }
  }
}

export default new OrderController();
