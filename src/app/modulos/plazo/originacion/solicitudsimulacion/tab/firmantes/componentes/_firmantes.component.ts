import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '../../../../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-sfirmantes',
  templateUrl: '_firmantes.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent],
})
export class FirmantesComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lrelacion: SelectItem[] = [{ label: '...', value: null }];

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TplaSolicitudFirmantes', 'TPLASOLICITUDFIRMANTES', false, true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    this.llenarRelacion();
  }

  ngAfterViewInit() {
  }
  crearNuevo() {
    super.crearNuevo();
    this.registro.ordenpresentacion = 1;
    this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }



  consultar() {
    // La consulta se hace desde el componente padre.
  }

  public crearDtoConsulta(): Consulta {

    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.ordenpresentacion', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');


    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta(coperacion: any) {
    this.mfiltros.pk_coperacion = coperacion;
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
    if (this.registro.esnuevo) {
      this.registro.cpersona = this.mcampos.cpersona;
    }
    this.actualizar();
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  /**Muestra lov de personas */
  public mostrarLovFirmante(): void {
    this.lovPersonas.mfiltrosigual.tipodepersona = 'N';
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  public fijarLovFirmanteSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpersona = reg.registro.cpersona;
      this.registro.mdatos.npersona = reg.registro.nombre;
    }
  }

  llenarRelacion() {
    this.lrelacion = [];
    this.lrelacion.push({ label: '...', value: null });
    this.lrelacion.push({ label: 'Y', value: 'Y' });
    this.lrelacion.push({ label: 'O', value: 'O' });
  }

}
