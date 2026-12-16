import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';


@Component({
  selector: 'app-lote-resultado-individual',
  templateUrl: '_loteResultadoIndividual.html',
  standalone: false
})
export class LoteResultadoIndividualComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  //  @Input() lote: any;
  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TloteResultadoIndividual', 'LOTEINDIVIDUAL', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {// primero crea un registro
    //    super.crearNuevo();
  }

  actualizar() { // Cuando doy confirmar se ejecuta
    //    super.actualizar();
  }

  eliminar() {
    //    super.eliminar();
  }

  cancelar() {
    //    super.cancelar();
  }

  public selectRegistro(registro: any) {
    //    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    super.consultar();
  }



  public fijarFiltrosConsulta() {
    // this.mfiltros.pk_clote = this.lote;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any, idSecuencial: any) {
    if (resp.cod === 'OK') {
      this.lregistros = resp.facturas;
    }
    if (resp.facturas.length <= 0 || resp.facturas == null) {
      this.mostrarMensajeInfo('NO EXISTEN FACTURAS REGISTRADOS EN LA FECHA Y EL ESTADO SELECCIONADO');
    }

    super.postQueryEntityBean(resp);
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

}

