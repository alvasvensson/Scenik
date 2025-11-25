<template>
    <b-container>
        <b-row>
            <h1>LOGIN</h1>
            <div>USERNAME <input v-model="username"/></div>
            <div>PASSWORD <input v-model="password"/></div>
            <div><b-button @click="getUser">Login</b-button></div>

        </b-row>
    </b-container>
</template>

<script>
import { Api } from '@/Api'

export default {
  name: 'users',
  data() {
    return {
      username: '',
      password: ''
    }
  },
  methods: {
    async getUser() {
      await Api.get('/users/id', {
        username: this.username,
        password: this.password
      }).then(response => {
        console.log(response)
      }).catch(error => {
        console.log('Error', error)
      })
    }
  }
}
</script>

<style scoped>
#app {
  font-family: 'Avenir', Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #002e5c;
  background-color: #91dfeb;
}

h1 {
    text-align: center;
    color: black;
    margin-top: 30px;
    margin-bottom: 20px;
    font-family:'Franklin Gothic Medium', 'Arial Narrow', Arial, sans-serif
}

input {
    font-family:'Franklin Gothic Medium', 'Arial Narrow', Arial, sans-serif;
    width: 20%;
    padding: 8px;
    margin-top: 5px;
    margin-bottom: 10px;
    border-radius: 4px;
    border: 1px solid #ccc;
}

.b-col{
    font-family:'Franklin Gothic Medium', 'Arial Narrow', Arial, sans-serif;
    width: 20%;
    padding: 20px;

}

.b-button {
    font-family:'Franklin Gothic Medium', 'Arial Narrow', Arial, sans-serif;
    background-color: #91dfeb;
    color: rgb(126, 154, 243);
    font-weight: bold;
    padding: 20px;
    border-radius: 6px;
    margin-top: 20px;
}

.b-col {
    margin-bottom: 15px;
}

</style>
