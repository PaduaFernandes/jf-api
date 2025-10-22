import { Sequelize } from "sequelize";
import mongoose from "mongoose";

import configDatabase from "../config/database";

import User from "../app/models/User";
import Product from "../app/models/Product";
import Category from "../app/models/Category";
import Stock from "../app/models/Stock"

const models = [User, Product, Category, Stock];

class Database {
  constructor() {
    this.init();
    this.mongo();
  }
  init() {
    this.connection = new Sequelize(configDatabase);
    models
      .map((model) => model.init(this.connection))
      .map(
        (model) => model.associate && model.associate(this.connection.models)
      );
  }
  mongo() {
    this.mongoConnection = mongoose.connect(
      "mongodb://localhost:27018/jfrepresentacoes"
    );
  }
}

export default new Database();
