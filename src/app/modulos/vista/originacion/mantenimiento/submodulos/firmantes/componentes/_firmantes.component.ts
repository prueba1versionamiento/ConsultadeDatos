import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '../../../../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-firmantes',
  templateUrl: '_firmantes.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent]
})
export class FirmantesComponent extends BaseComponent implements OnInit, AfterViewInit {

  public ltipofirma: SelectItem[] = [{ label: '...', value: null }];
  public lrelacion: SelectItem[] = [{ label: '...', value: null }];

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisSolicitudFirmantes', 'FIRMANTES', false, true);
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
    if (this.mfiltros.pk_csolicitud !== undefined) {
      this.registro.pk.csolicitud = this.mfiltros.pk_csolicitud;
    }
  }

  actualizar() {
    super.actualizar();
    this.fijarTipoFirma();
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

  // Inicia CONSULTA *********************

  consultar() {
    // La consulta se hace desde el componente padre.
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'y', 't.ordenpresentacion', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
    consulta.addSubquery('TvisTipoFirma', 'nombre', 'ntipofirma', 'i.pk = t.ctipofirma ');

    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta(csolicitud: any) {
    this.mfiltros.pk_csolicitud = csolicitud;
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

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  /**Muestra lov de personas */
  public mostrarLovFirmante(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  public fijarLovFirmanteSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpersona = reg.registro.cpersona;
      this.registro.mdatos.npersona = reg.registro.nombre;
    }
  }

  fijarTipoFirma(): void {
    if (this.registro === undefined || this.registro.ctipofirma === undefined) {
      return;
    }
    for (const i in this.ltipofirma) {
      if (this.ltipofirma.hasOwnProperty(i)) {
        const reg: SelectItem = this.ltipofirma[i];
        if (reg.value === this.registro.ctipofirma) {
          this.registro.mdatos.ntipofirma = reg.label;
        }
      }
    }
  }

  llenarRelacion() {
    this.lrelacion = [];
    this.lrelacion.push({ label: '...', value: null });
    this.lrelacion.push({ label: 'Y', value: 'Y' });
    this.lrelacion.push({ label: 'O', value: 'O' });
  }

}
