import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-generacion',
  templateUrl: 'generacion.html',
  standalone: true,
  imports: [SharedModule]
})
export class GeneracionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public lRegEntidad: SelectItem[] = [{ label: '...', value: null }];
  public lfrecuencia: SelectItem[] = [{ label: '...', value: null }];
  public lferiado: SelectItem[] = [{ label: '...', value: null }];

  nFrecuencia: string;
  cFrecuencia: number;

  constructor(router: Router, appService: AppService) {// ya estan definidos los alias
    super(router, appService, 'TregEstructura', 'ESTRUCTURA', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {

  }

  crearNuevo() {// primero crea un registro
    //
  }

  actualizar() { // Cuando doy confirmar se ejecuta
    //
  }

  eliminar() {
    //
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    this.mfiltros.activo = 1;
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TregFrecuencia', 'nombre', 'nombreFrecuencia', 'i.pk = t.cfrecuencia');
    consulta.cantidad = 50;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.mcampos.fproceso)) {
      this.mostrarMensajeError('FECHA DE CORTE REQUERIDO');
      return;
    }
    const lpks = [];
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const genera = this.lregistros[i]['seleccionado'];
        if (genera) {
          lpks.push(this.lregistros[i].pk);
        }
      }
    }
    if (lpks.length <= 0) {
      this.mostrarMensajeError('REGISTROS NO SELECCIONADOS');
      return;
    }

    this.rqMantenimiento.LISTAESTRUCTURA = lpks;
    this.rqMantenimiento.FECHAPROCESO = this.fechaToString(this.mcampos.fproceso);
    this.rqMantenimiento.CFRECUENCIA = this.mfiltros.cfrecuencia;
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const mfiltrosRegEntidad: any = { 'activo': 1 };
    const consultaRegEntidad = super.crearConsulta('TregEntidad', 'Y', 't.nombre', mfiltrosRegEntidad, {});
    this.addConsultaCatalogos('ENTIDADES', consultaRegEntidad, this.lRegEntidad, this.llenarRegEntidad, 'pk', this.componentehijo);

    const consultaFrecuencia = super.crearConsulta('TregFrecuencia', 'Y', 't.nombre', {}, {});
    this.addConsultaCatalogos('FRECUENCIAS', consultaFrecuencia, this.lfrecuencia, this.llenarFrecuencia, 'pk', this.componentehijo);

    this.ejecutarConsultaCatalogos();
  }

  public llenarRegEntidad(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    componentehijo.mfiltrosigual.pk_centidad = pLista[0].value;
  }

  public llenarFrecuencia(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
    componentehijo.nFrecuencia = pLista[0].label;
    componentehijo.cFrecuencia = pLista[0].value;
  }

}
