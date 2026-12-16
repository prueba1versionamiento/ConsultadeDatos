import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';

@Component({
  selector: 'app-lote-resultado-cabecera',
  templateUrl: '_loteResultadoGeneral.html',
  standalone: false
})
export class LoteResultadoGeneralComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  comboSelect: any;
  //  @Input() loteForModulo: any;
  //  @Input() fproceso: any;
  @Output() numeroejecucion = new EventEmitter();

  selected: any;
  fprocesoAgrupado: any;
  pageNumber: number;
  pageSize: number;
  tipoEstado: any;
  tipoConsulta: number;


  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TloteResultado', 'LOTERESULTADOGENERAL', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {// primero crea un registro
  }

  actualizar() { // Cuando doy confirmar se ejecuta
  }

  eliminar() {
  }

  cancelar() {
  }


  public consultarSiguiente() {
    this.pageNumber++;

    this.rqConsulta.CODIGOCONSULTA = 'CONSULTASWFACTURACION';

    this.rqConsulta.flote = this.fechaToInteger(this.fprocesoAgrupado);
    this.rqConsulta.pageNumber = this.pageNumber;
    this.rqConsulta.pageSize = this.pageSize;
    this.rqConsulta.tipoConsulta = this.tipoConsulta;
    this.rqConsulta.tipoEstado = this.tipoEstado;
    super.consultarSiguiente();
  }

  public consultarAnterior() {
    if (this.rqConsulta.pageNumber <= 0) {
      return;
    }
    this.pageNumber--;

    this.rqConsulta.CODIGOCONSULTA = 'CONSULTASWFACTURACION';

    this.rqConsulta.flote = this.fechaToInteger(this.fprocesoAgrupado);
    this.rqConsulta.pageNumber = this.pageNumber;
    this.rqConsulta.pageSize = this.pageSize;
    this.rqConsulta.tipoConsulta = this.tipoConsulta;
    this.rqConsulta.tipoEstado = this.tipoEstado;

    super.consultarAnterior();
  }

  public selectRegistro(registro: any) {
    //    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    super.consultar();
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any, fproceso: any, paginaInicio: number, numeroRegistros: number, tipoConsulta: number, selectedEstado: any) {
    if (resp.cod === 'OK') {
      this.lregistros = resp.lotes;
    }
    if (resp.lotes.length <= 0 || resp.lotes == null) {
      this.mostrarMensajeInfo('NO EXISTEN LOTES REGISTRADOS EN LA FECHA SELECCIONADA');
    }

    if (fproceso != null || fproceso.length > 0) {
      this.fprocesoAgrupado = fproceso;
      this.pageNumber = paginaInicio;
      this.pageSize = numeroRegistros;
      this.tipoEstado = selectedEstado;
      this.tipoConsulta = tipoConsulta;
    }

    super.postQueryEntityBean(resp);
  }
  public obtenerParam(param: any) {

    console.log(param);
    super.postQueryEntityBean(param);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public crearDtoMantenimiento() {
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  consultarCatalogos(): any {
  }
}

