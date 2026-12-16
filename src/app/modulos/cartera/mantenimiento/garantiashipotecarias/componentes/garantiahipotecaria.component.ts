import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';

import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DataViewModule } from 'primeng/dataview';
import { SelectButtonModule } from 'primeng/selectbutton';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-garantiahipotecaria',
  templateUrl: 'garantiahipotecaria.html',
  standalone: true,
  imports: [SharedModule, DataViewModule, SelectButtonModule, JasperModule, LovOperCarteraComponent],
})
export class GarantiaHipotecariaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public fini;

  public ffin;

  public todos = false;

  constantacionfisica = -1;

  public lisCambiosHipotecas = [];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];

  @ViewChild(LovOperCarteraComponent, { static: false })
  private lovOperacion: LovOperCarteraComponent;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  public todasLasSucursales = true;
  public lagenciastotal: any = [];
  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lSucursalesOriginal: SelectItem[] = [];

  lopciones = [
    { label: 'NO', value: 0 },
    { label: 'SI', value: 1 }]

  public listatipoconsulta: SelectItem[] = [{ label: 'IDENTIFICACION/NUMERO CREDITO', value: 1 },
  { label: 'RANGO FECHAS', value: 2 }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CREDITOSHIPOTECA', false, false);
    this.componentehijo = this;
  }

  mostrarLovOperacionCartera(): void {
    this.lovOperacion.mfiltrosesp.cestatus = 'in (\'VIG\',\'VEN\',\'CAS\')';
    this.lovOperacion.showDialogPersona();
  }

  cambiosconsulta() {

    this.mcampos.cpersona = null;
    this.mcampos.coperacioncredito = "";
    this.fini = null;
    this.constantacionfisica = -1;

    this.ffin = null;
    this.mcampos.fisico = null;
    if (this.tran == 144) {
      this.mcampos.cusuariocredito = "";
    }

  }

  fijarLovOperacionCarteraSelec(reg: any): void {

    this.mcampos.coperacioncredito = reg.registro.coperacion;
    this.consultar();
  }

  manejarDatosLovOperacionCartera(reg) {
    this.mcampos.coperacioncredito = reg.OPERACION[0].coperacion;
    this.consultar();
  }

  ngOnInit() {
    this.autoconsulta = false;
    super.init();
    this.mcampos.cagencia = 0;
    this.mcampos.csucursal = 0;
    if (this.tran != 145) {
      this.mcampos.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
      this.mcampos.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    }
    this.mcampos.coperacioncredito = "";
    this.consultarCatalogos();
    this.mcampos.tipoconsulta = 1;
    if (this.tran != 145) {
      this.todasLasSucursales = false;
    }
  }

  public actualizarTodasSucursales() {
    if (this.todasLasSucursales) {
      this.mcampos.csucursal = 0;


      // this.cambiarTodas();
    }
  }

  estadoTodas(): void {

    this.lsucursales.forEach((a, i) => {
      if (Number(a.value) === Number(this.mcampos.csucursal)) {
        console.log(i);
        if (this.lsucursales[i].label === 'TODAS') {
          this.lsucursales[i].label = this.lSucursalesOriginal[i].label;
        }
        return;
      }
    });

  }

  fijarListaAgencias(csucursal: any) {


    this.lagencias = [];
    this.lagencias.push({ label: '...', value: null });
    for (const i in this.lagenciastotal) {
      if (this.lagenciastotal.hasOwnProperty(i)) {
        const reg: any = this.lagenciastotal[i];
        if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
          this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
        }
      }
    }
  }
  cambiarTodas(): void {

    this.lsucursales.forEach((a, i) => {
      if (Number(a.value) === Number(this.mcampos.csucursal)) {
        this.lsucursales[i].label = 'TODAS';
        return;
      }
    });
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 50;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, this.llenaListaCatalogo, 'pk.csucursal', null, false);

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);
    this.autoconsulta = false;
    this.ejecutarConsultaCatalogos();
  }

  public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.lagenciastotal = pListaResp;
  }


  ngAfterViewInit() {

  }

  crearNuevo() {
    //
  }

  actualizar() {
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }



  consultar() {
    if (this.mcampos.tipoconsulta == undefined) {
      return;
    }
    if (this.mcampos.tipoconsulta == 1) {
      if (this.mcampos.coperacioncredito == "") {
        this.mostrarMensajeError('SELECCIONE UNA OPERACION DE CREDITO');
        return;
      }
    } else {
      if (this.estaVacio(this.fini) || this.estaVacio(this.ffin)) {
        this.mostrarMensajeError('FECHA DE INICIO Y/O FINALIZACIÓN REQUERIDAS');
        return;
      }
    }

    this.lisCambiosHipotecas = [];
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'HIPOTECASCREDITOS';
    this.rqConsulta.finicio = (!this.estaVacio(this.fini)) ? super.fechaToInteger(this.fini) : null;
    this.rqConsulta.ffin = (!this.estaVacio(this.ffin)) ? super.fechaToInteger(this.ffin) : null;
    this.rqConsulta.cagenciaconsulta = (!this.todasLasSucursales) ? 1 : null;
    this.rqConsulta.csucursalconsulta = (!this.todasLasSucursales) ? this.mcampos.csucursal : null;
    this.rqConsulta.coperacioncredito = this.mcampos.coperacioncredito;
    this.rqConsulta.cusuariocredito = this.mcampos.cusuariocredito;
    this.rqConsulta.constatacionfisica = this.constantacionfisica != -1 ? this.constantacionfisica : null;
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    super.postQueryEntityBean(resp);
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    // this.crearDtoMantenimiento();

    const lhipotecascredito = this.obtenerOperacionesJustificar();
    if (lhipotecascredito.length <= 0) {
      this.mostrarMensajeError('GARANTIAS HIPOTECARIAS NO SELECCIONADAS');
      return;
    }

    this.rqMantenimiento.LHIPOTECASCREDITO = lhipotecascredito;
    super.grabar();
  }

  obtenercambios(registro) {
    let existeregistro = false
    this.lisCambiosHipotecas.forEach(hipoteca => {
      if (hipoteca.coperacioncredito == registro.coperacioncredito && hipoteca.coperaciongarantia == registro.coperaciongarantia) {
        existeregistro = true;
        hipoteca.constanciafisica = registro.constanciafisica;
      }
    });
    if (!existeregistro) {
      this.lisCambiosHipotecas.push(registro);
    }


  }

  /**Verifica que existan cambios en los registros. */
  existeCambiosRegistro(registrosOriginales, registro) {
    let existeCambios = false;
    let aux;
    if (registrosOriginales === undefined) {
      return existeCambios;
    }
    for (const i in registrosOriginales) {
      if (registrosOriginales.hasOwnProperty(i)) {
        const reg = registrosOriginales[i];
        if (reg.idreg === registro.idreg) {
          aux = reg;
          break;
        }
      }
    }
    if (aux === undefined) {
      return existeCambios;
    }
    const a = JSON.stringify(registro);
    const b = JSON.stringify(aux);
    if (a !== b) {
      existeCambios = true;
    }
    return existeCambios;
  }

  obtenerOperacionesJustificar() {

    const ljustificar = [];
    for (const i in this.lisCambiosHipotecas) {
      if (this.lisCambiosHipotecas.hasOwnProperty(i)) {
        const item = this.lisCambiosHipotecas[i];
        if (this.existeCambiosRegistro(this.lregistrosOriginales, item)) {
          ljustificar.push(item);
        }
      }
    }
    return ljustificar;
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod === 'OK') {
      this.enproceso = false;
      this.consultar();
    }
  }

  private obtenerNombresucursal(csucursal: number): string {
    let nombresucursal = "";
    this.lsucursales.forEach(sucursal => {
      if (sucursal.value == csucursal) {
        nombresucursal = sucursal.label;
      }
    });
    return nombresucursal;
  }

  descargarReporte() {

    if (this.mcampos.tipoconsulta == 1) {
      if (this.mcampos.coperacioncredito == "") {
        this.mostrarMensajeError('SELECCIONE UNA OPERACION DE CREDITO');
        return;
      }
    } else {
      if (this.estaVacio(this.fini) || this.estaVacio(this.ffin)) {
        this.mostrarMensajeError('FECHA DE INICIO Y/O FINALIZACIÓN REQUERIDAS');
        return;
      }
    }

    this.jasper.parametros.nombresucursal = (!this.todasLasSucursales) ? this.obtenerNombresucursal(this.mcampos.csucursal) : "TODOS";
    this.jasper.nombreReporteJasper = '7/garantiahipotecario.jasper';
    this.jasper.nombreArchivo = 'Creditos con garantias hipotecarios';
    this.jasper.parametros.csucursalactivo = this.mfiltrosigual.csucursal;
    this.jasper.parametros.fechainicio = (!this.estaVacio(this.fini)) ? super.fechaToInteger(this.fini) : 0;
    this.jasper.parametros.fechafin = (!this.estaVacio(this.ffin)) ? super.fechaToInteger(this.ffin) : 0;
    this.jasper.parametros.cagenciaconsulta = (!this.todasLasSucursales) ? 1 : 0;
    this.jasper.parametros.csucursalconsulta = (!this.todasLasSucursales) ? this.mcampos.csucursal : 0;
    this.jasper.parametros.coperacioncredito = this.mcampos.coperacioncredito != "" ? this.mcampos.coperacioncredito : " ";
    this.jasper.parametros.cusuariocredito = this.mcampos.cusuariocredito != "" ? this.mcampos.cusuariocredito : " ";
    this.jasper.parametros.constatacionfisica = this.constantacionfisica != -1 ? this.constantacionfisica : -1;
    this.jasper.parametros.nombreusuario = this.appService.dtoServicios.mradicacion['np'];
    this.jasper.parametros.csucursallogueado = this.appService.dtoServicios.mradicacion.csucursal;
    this.jasper.parametros.ctransaccion = this.tran;



    this.jasper.generaReporteCore();
  }
}
