import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';

@Component({
  selector: 'app-saldo-promedio',
  templateUrl: 'saldoPromedio.html',
  standalone: false
})
export class SaldoPromedioComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];

  public lagenciastodos = [];

  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  public lproductos: SelectItem[] = [{ label: '...', value: null }];

  public ltiposproductotodos = [];

  public ltiposproducto: SelectItem[] = [{ label: '...', value: null }];

  public lestados: SelectItem[] = [{ label: '...', value: null }];



  public csucursalseleccionados = null;

  public cagenciaseleccionados = null;

  public cproductoseleccionados = null;

  public ctipoproductoseleccionados = null;

  public cestadosseleccionados = null;



  public todossucursales = true;

  public todosagencias = true;

  public todosproductos = true;

  public todostiposproductos = true;

  public todosestados = true;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'SALDOSVISTA', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    this.consultarCatalogos();
    const fecha = new Date();
    this.mcampos.camposfecha.finicio = fecha;
    this.mcampos.camposfecha.ffin = fecha;
  }

  ngAfterViewInit() {
  }

  descargarReporte(): void {
    this.jasper.nombreReporteJasper = '5/saldos_promedio.jasper'; // estcuenta
    this.jasper.nombreArchivo = 'REPORTE_SALDOS_PROMEDIO';

    // Agregar parametros
    this.jasper.parametros['csucursalproducto'] = this.csucursalseleccionados;
    this.jasper.parametros['cagenciaproducto'] = this.cagenciaseleccionados;
    this.jasper.parametros['cproducto'] = this.cproductoseleccionados;
    this.jasper.parametros['ctipoproducto'] = this.ctipoproductoseleccionados;
    this.jasper.parametros['cestado'] = this.cestadosseleccionados;

    console.log(Number(this.fechaToInteger(this.mcampos.camposfecha.finicio).toString().substring(0, 6)));

    this.jasper.parametros['anioMes'] = Number(this.fechaToInteger(this.mcampos.camposfecha.finicio).toString().substring(0, 6));
    // this.jasper.parametros['fechaHasta'] = this.fechaToString(this.mcampos.camposfecha.ffin);

    if (this.todossucursales || (this.csucursalseleccionados.length === this.lsucursales.length && this.lsucursales.length !== 1)) {
      this.jasper.parametros['csucursalproducto'] = null;
      this.jasper.parametros['nsucursalproducto'] = 'TODOS';
    } else if (this.csucursalseleccionados.length === 1) {
      this.jasper.parametros['nsucursalproducto'] = this.lsucursales.find(item => item.value === this.csucursalseleccionados[0]).label;
    } else {
      this.jasper.parametros['nsucursalproducto'] = 'VARIOS';
    }

    if (this.todosagencias || !this.estaVacio(this.cagenciaseleccionados) && this.cagenciaseleccionados.length === this.lagencias.length) {
      this.jasper.parametros['cagenciaproducto'] = null;
      this.jasper.parametros['nagenciaproducto'] = 'TODOS';
    } else if (!this.estaVacio(this.cagenciaseleccionados) && this.cagenciaseleccionados.length === 1) {
      this.jasper.parametros['nagenciaproducto'] = this.lagencias.find(item => item.value === this.cagenciaseleccionados[0]).label;
    } else {
      this.jasper.parametros['nagenciaproducto'] = 'VARIOS';
    }

    if (this.todosproductos || (this.cproductoseleccionados.length === this.lproductos.length && this.lproductos.length !== 1)) {
      this.jasper.parametros['cproducto'] = null;
      this.jasper.parametros['nproducto'] = 'TODOS';
    } else if (this.cproductoseleccionados.length === 1) {
      this.jasper.parametros['nproducto'] = this.lproductos.find(item => item.value === this.cproductoseleccionados[0]).label;
    } else {
      this.jasper.parametros['nproducto'] = 'VARIOS';
    }

    if (this.todostiposproductos || !this.estaVacio(this.ctipoproductoseleccionados) && this.ctipoproductoseleccionados.length === this.ltiposproducto.length) {
      this.jasper.parametros['ctipoproducto'] = null;
      this.jasper.parametros['ntipoproducto'] = 'TODOS';
    } else if (!this.estaVacio(this.ctipoproductoseleccionados) && this.ctipoproductoseleccionados.length === 1) {
      this.jasper.parametros['ntipoproducto'] = this.ltiposproducto.find(item => item.value === this.ctipoproductoseleccionados[0]).label;
    } else {
      this.jasper.parametros['ntipoproducto'] = 'VARIOS';
    }

    if (this.todosestados || (this.cestadosseleccionados.length === this.lestados.length && this.lestados.length !== 1)) {
      this.jasper.parametros['cestado'] = null;
      this.jasper.parametros['nestado'] = 'TODOS';
    } else if (this.cestadosseleccionados.length === 1) {
      this.jasper.parametros['nestado'] = this.lestados.find(item => item.value === this.cestadosseleccionados[0]).label;
    } else {
      this.jasper.parametros['nestado'] = 'VARIOS';
    }

    this.jasper.generaReporteCore();
  }

  public todosSucursal() {
    if (this.todossucursales) {
      this.csucursalseleccionados = [];
      for (const i in this.lsucursales) {
        if (this.lsucursales.hasOwnProperty(i)) {
          const valor = this.lsucursales[i].value;
          if (this.csucursalseleccionados.indexOf(valor) < 0) {
            this.csucursalseleccionados.push(valor);
          }
        }
      }
      this.todosagencias = true;
      this.cagenciaseleccionados = null;
    } else {
      this.todosagencias = false;
      this.csucursalseleccionados = null;
      this.lagencias = [];
    }
  }

  public seleccionaSucursal(csucursal: any) {
    this.todossucursales = false;
    this.csucursalseleccionados = [];
    if (!this.estaVacio(csucursal[0])) {
      this.csucursalseleccionados.push(csucursal[0]);
    } else {
      this.todosagencias = false;
      this.cagenciaseleccionados = null;
    }
    this.llenaAgencias(csucursal[0]);
  }

  public todosAgencia() {
    if (this.todosagencias) {
      this.cagenciaseleccionados = [];
      for (const i in this.lagencias) {
        if (this.lagencias.hasOwnProperty(i)) {
          const valor = this.lagencias[i].value;
          if (this.cagenciaseleccionados.indexOf(valor) < 0) {
            this.cagenciaseleccionados.push(valor);
          }
        }
      }
    } else {
      this.cagenciaseleccionados = null;
    }
  }

  public seleccionaAgencia(cagencia: any) {
    if (this.cagenciaseleccionados.length === this.lagencias.length) {
      this.todosagencias = true;
    } else {
      this.todosagencias = false;
    }
  }

  public todosProducto() {
    if (this.todosproductos) {
      this.cproductoseleccionados = [];
      for (const i in this.lproductos) {
        if (this.lproductos.hasOwnProperty(i)) {
          const valor = this.lproductos[i].value;
          if (this.cproductoseleccionados.indexOf(valor) < 0) {
            this.cproductoseleccionados.push(valor);
          }
        }
      }
      this.todostiposproductos = true;
      this.ctipoproductoseleccionados = null;
    } else {
      this.todostiposproductos = false;
      this.cproductoseleccionados = null;
      this.ltiposproducto = [];
    }
  }

  public seleccionaProducto(cproducto: any) {
    this.todosproductos = false;
    this.cproductoseleccionados = [];
    if (!this.estaVacio(cproducto[0])) {
      this.cproductoseleccionados.push(cproducto[0]);
    } else {
      this.todostiposproductos = false;
      this.ctipoproductoseleccionados = null;
    }
    this.llenaTiposProducto(cproducto[0]);
  }

  public todosTipoProducto() {
    if (this.todostiposproductos) {
      this.ctipoproductoseleccionados = [];
      for (const i in this.ltiposproducto) {
        if (this.ltiposproducto.hasOwnProperty(i)) {
          const valor = this.ltiposproducto[i].value;
          if (this.ctipoproductoseleccionados.indexOf(valor) < 0) {
            this.ctipoproductoseleccionados.push(valor);
          }
        }
      }
    } else {
      this.ctipoproductoseleccionados = null;
    }
  }

  public seleccionaTipoProducto(ctipoproducto: any) {
    if (this.ctipoproductoseleccionados.length === this.ltiposproducto.length) {
      this.todostiposproductos = true;
    } else {
      this.todostiposproductos = false;
    }
  }

  public todosEstado() {
    if (this.todosestados) {
      this.cestadosseleccionados = [];
      for (const i in this.lestados) {
        if (this.lestados.hasOwnProperty(i)) {
          const valor = this.lestados[i].value;
          if (this.cestadosseleccionados.indexOf(valor) < 0) {
            this.cestadosseleccionados.push(valor);
          }
        }
      }
    } else {
      this.cestadosseleccionados = null;
    }
  }

  public seleccionaEstado(cestado: any) {
    if (this.cestadosseleccionados.length === this.lestados.length) {
      this.todosestados = true;
    } else {
      this.todosestados = false;
    }
  }

  public llenaAgencias(csucursal: any) {
    this.lagencias = [];
    if (this.estaVacio(csucursal)) {
      return;
    }
    for (const i in this.lagenciastodos) {
      if (this.lagenciastodos.hasOwnProperty(i)) {
        const item = this.lagenciastodos[i];
        if (item.pk.csucursal === csucursal) {
          this.lagencias.push({ label: item.nombre, value: item.pk.cagencia });
        }
      }
    }
  }

  public llenaTiposProducto(cproducto: any) {
    this.ltiposproducto = [];
    if (this.estaVacio(cproducto)) {
      return;
    }
    for (const i in this.ltiposproductotodos) {
      if (this.ltiposproductotodos.hasOwnProperty(i)) {
        const item = this.ltiposproductotodos[i];
        if (item.pk.cproducto === cproducto) {
          this.ltiposproducto.push({ label: item.nombre, value: item.pk.ctipoproducto });
        }
      }
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const mfiltrosSucursal: any = { 'pk_ccompania': this.appService.dtoServicios.mradicacion.ccompania };
    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', mfiltrosSucursal, null);
    consultaSucursal.cantidad = 100;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenaListaCatalogo, 'pk.csucursal', null, false);

    const mfiltrosAgencia: any = { 'pk_ccompania': this.appService.dtoServicios.mradicacion.ccompania };
    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', mfiltrosAgencia, null);
    consultaAgencia.cantidad = 100;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastodos, this.llenarAgenciasTodos, null, this.componentehijo);

    const mfiltrosProd: any = { 'pk_cmodulo': 5 };
    const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, {});
    consultaProd.cantidad = 100;
    this.addConsultaCatalogos('PRODUCTO', consultaProd, this.lproductos, this.llenaListaCatalogo, 'pk.cproducto', null, false);

    const mfiltrosTipoProd: any = { 'pk_cmodulo': 5 };
    const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.nombre', mfiltrosTipoProd, {});
    consultaTipoProd.cantidad = 100;
    this.addConsultaCatalogos('TIPOPRODUCTO', consultaTipoProd, this.ltiposproductotodos, this.llenarTiposProductosTodos, null, this.componentehijo);

    const consultaEstado = super.crearConsulta('TvisEstatus', 'Y', 't.nombre', null, null);
    consultaEstado.cantidad = 100;
    this.addConsultaCatalogos('ESTADO', consultaEstado, this.lestados, this.llenarEstados, 'pk', this.componentehijo, false);

    this.ejecutarConsultaCatalogos();
  }

  public llenarAgenciasTodos(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    while (pLista.length > 0) {
      pLista.pop();
    }
    for (const i in pListaResp) {
      if (pListaResp.hasOwnProperty(i)) {
        const reg = pListaResp[i];
        pLista.push(reg);
      }
    }

    componentehijo.todossucursales = true;
    componentehijo.todosSucursal();
  }

  public llenarTiposProductosTodos(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    while (pLista.length > 0) {
      pLista.pop();
    }
    for (const i in pListaResp) {
      if (pListaResp.hasOwnProperty(i)) {
        const reg = pListaResp[i];
        pLista.push(reg);
      }
    }

    componentehijo.todosproductos = true;
    componentehijo.todosProducto();
  }

  public llenarEstados(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null,): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, agregaRegistroVacio, componentehijo);

    componentehijo.todosestados = true;
    componentehijo.todosEstado();
  }

}
