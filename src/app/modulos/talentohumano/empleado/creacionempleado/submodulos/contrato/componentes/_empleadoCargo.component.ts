import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovAreasComponent } from '@cima/modulos/generales/lov/areas/componentes/lov.areas.component';
import { LovDepartamentosComponent } from '@cima/modulos/generales/lov/departamentos/componentes/lov.departamentos.component';
import { LovCargosComponent } from '@cima/modulos/generales/lov/cargos/componentes/lov.cargos.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-empleado-cargo',
  template: `<app-lov-areas (eventoLov)="fijarLovAreas($event)"></app-lov-areas>
             <app-lov-departamentos (eventoLov)="fijarLovDepartamentos($event)"></app-lov-departamentos>
             <app-lov-cargos (eventoLov)="fijarLovCargos($event)"></app-lov-cargos>`,
  standalone: true,
  imports: [SharedModule, LovAreasComponent, LovDepartamentosComponent, LovCargosComponent]
})
export class EmpleadoCargoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovAreasComponent, { static: true })
  private lovAreas: LovAreasComponent;

  @ViewChild(LovDepartamentosComponent, { static: true })
  private lovDepartamentos: LovDepartamentosComponent;

  @ViewChild(LovCargosComponent, { static: true })
  private lovCargos: LovCargosComponent;

  @Input()
  contrato: BaseComponent;

  public mostrarDialogoLista = false;

  public esCambioFuncionCargo: Boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuEmpleadoCargo', 'EMPLEADOCARGO', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.mcampos.camposfecha.finiciocargo = null;
    this.mcampos.camposfecha.ffincargo = null;
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.pk.ccontrato = this.contrato.registro.pk.ccontrato;
    this.registro.esvinculante = false;
    this.esCambioFuncionCargo = true;
  }

  actualizar() {
    this.registro.finiciocargo = this.fechaToInteger(this.registro.mdatos.finiciocargo);
    this.registro.ffincargo = this.fechaToInteger(this.registro.mdatos.ffincargo);
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.finiciocargo desc', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenCargo', 'nombre', 'ncargo', 't.pk.ccompania=i.pk.ccompania and t.carea=i.pk.carea and t.ccargo=i.pk.ccargo');
    consulta.addSubquery('TgenArea', 'nombre', 'narea', 't.pk.ccompania=i.pk.ccompania and t.carea=i.pk.carea');
    consulta.addSubquery('TgenDepartamento', 'nombre', 'ndepartamento', 't.pk.ccompania=i.pk.ccompania and t.carea=i.pk.carea and t.cdepartamento=i.pk.cdepartamento');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  mostrarLovAreas(): void {
    this.lovAreas.mfiltrosigual.activo = true;
    this.lovAreas.mfiltrosigual.aprobadoth = true;
    if (!this.lovAreas.consulto) {
      this.lovAreas.consultar();
    }
    this.lovAreas.showDialog();
  }

  fijarLovAreas(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.carea = reg.registro.pk.carea;
      this.registro.mdatos.narea = reg.registro.nombre;

      this.registro.cdepartamento = null;
      this.registro.mdatos.ndepartamento = null;
      this.registro.ccargo = null;
      this.registro.mdatos.ncargo = null;

      this.mostrarLovDepartamentos();
    }
  }

  mostrarLovDepartamentos(): void {
    if (this.estaVacio(this.registro.carea)) {
      this.mostrarMensajeError('ÁREA REQUERIDA');
      return;
    }
    this.lovDepartamentos.mfiltros.pk_carea = this.registro.carea;
    this.lovDepartamentos.mfiltrosigual.activo = true;
    this.lovDepartamentos.consultar();
    this.lovDepartamentos.showDialog();
  }

  fijarLovDepartamentos(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cdepartamento = reg.registro.pk.cdepartamento;
      this.registro.mdatos.ndepartamento = reg.registro.nombre;

      this.registro.ccargo = null;
      this.registro.mdatos.ncargo = null;

      this.mostrarLovCargos();
    }
  }

  mostrarLovCargos(): void {
    if (this.estaVacio(this.registro.carea)) {
      this.mostrarMensajeError('ÁREA REQUERIDA');
      return;
    }
    this.lovCargos.mfiltros.pk_carea = this.registro.carea;
    this.lovCargos.mfiltrosigual.aprobadoth = true;
    this.lovCargos.mfiltros.activo = true;
    this.lovCargos.consultar();
    this.lovCargos.showDialog();
  }

  fijarLovCargos(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.ccargo = reg.registro.pk.ccargo;
      this.registro.mdatos.ncargo = reg.registro.nombre;
    }
  }

  obtenerRegistrosCargos() {
    let lregistrosCargos = [];
    for (const item of this.lregistros) {
      if (item.pk.ccontrato == this.contrato.registro.pk.ccontrato) {
        lregistrosCargos.push(item);
      }
    }
    return lregistrosCargos;
  }

}
