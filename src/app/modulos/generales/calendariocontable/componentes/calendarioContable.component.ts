import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-cal-cont',
  templateUrl: 'calendarioContable.html',
  standalone: true,
  imports: [SharedModule]
})
export class CalendarioContableComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public ldias = [];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenCatalogoDetalle', 'GENERACIONCALENARIO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.mcampos.anioactual = this.anioactual;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    //
  }

  actualizar() {
    //
  }

  eliminar() {
    //
  }

  cancelar() {
    //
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cdetalle', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_ccatalogo = 5;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.ldias = [];
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        const reg = new Object();
        reg['dia'] = item.clegal;
        reg['ndia'] = item.nombre;
        reg['trabajo'] = null;
        reg['contable'] = null;
        if (item.clegal !== '1' && item.clegal !== '7') {
          reg['trabajo'] = true;
          reg['contable'] = true;
        }
        this.ldias.push(reg);
      }
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.csucursalinicio = this.mcampos.csucursalinicio;
    this.rqMantenimiento.csucursalfin = this.mcampos.csucursalfin;
    this.rqMantenimiento.fini = this.fechaToInteger(this.mcampos.finicio);
    this.rqMantenimiento.anio = this.mcampos.anioactual;
    this.rqMantenimiento.mdatos.LISTACCOUNTINDATE = this.ldias;

    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  validaGrabar() {
    return this.validaFiltrosConsulta();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }



}
