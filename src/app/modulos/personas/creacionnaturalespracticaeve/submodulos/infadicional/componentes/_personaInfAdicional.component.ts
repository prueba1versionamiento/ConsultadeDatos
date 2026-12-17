import { Component, OnInit, AfterViewInit, Input, DoCheck } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta, DtoMantenimiento } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';

@Component({
  selector: 'app-persona-inf-adicional',
  templateUrl: '_personaInfAdicional.html',
  standalone: true,
  imports: [SharedModule]
})
export class PersonaInfAdicionalComponent extends BaseComponent implements OnInit, AfterViewInit, DoCheck {

  public ltipovivienda: SelectItem[] = [{ label: '...', value: null }];

  public lrelaciondependencia: SelectItem[] = [{ label: '...', value: null }];

  public lorgingresos: SelectItem[] = [{ label: '...', value: null }];

  public lorgingresosaux: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperInformacionAdicional', 'ADICIONAL', true, true);
    this.componentehijo = this;
  }

  @Input() totalActualiza: any;

  ngOnInit() {
    super.init();
    this.llenarTipoVivienda();
    this.llenarRelacionDependencia();
    this.mcampos.camposfecha.factualizacionpatrimonio = null;
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.tipoviviendaccatalogo = 213;
    this.registro.relaciondependenciaccatalogo = 215;
    this.registro.origeningresosccatalogo = 217;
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

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.filtrarOrigenIngresos();
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  validaGrabar() {
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO [INFORMACION ADICIONAL]');
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext: DtoMantenimiento = null) {
    if (resp.cod !== 'OK' || this.estaVacio(resp.ADICIONAL)) {
      return;
    }
    if (!isNaN(resp.totalact)) {
      this.registro.totalactivos = resp.totalact;
    }
    if (!isNaN(resp.totalpasv)) {
      this.registro.totalpasivos = resp.totalpasv;
    }
    if (!isNaN(resp.totaling)) {
      this.registro.totalingresos = resp.totaling;
    }
    if (!isNaN(resp.totalegre)) {
      this.registro.totalegresos = resp.totalegre;
    }
    this.actualizar();
    super.postCommitEntityBean(resp, dtoext);
  }

  llenarTipoVivienda() {
    this.ltipovivienda = [];
    this.ltipovivienda.push({ label: '...', value: null });
    this.ltipovivienda.push({ label: 'PROPIA HIPOTECADA', value: 'P' });
    this.ltipovivienda.push({ label: 'PROPIA NO HIPOTECADA', value: 'N' });
    this.ltipovivienda.push({ label: 'ARRENDADA', value: 'A' });
    this.ltipovivienda.push({ label: 'PRESTADA', value: 'S' });
    this.ltipovivienda.push({ label: 'VIVE CON FAMILIARES', value: 'F' });
  }

  llenarRelacionDependencia() {
    this.lrelaciondependencia = [];
    this.lrelaciondependencia.push({ label: '...', value: null });
    this.lrelaciondependencia.push({ label: 'DEPENDIENTE', value: 'D' });
    this.lrelaciondependencia.push({ label: 'INDEPENDIENTE', value: 'I' });
  }

  public filtrarOrigenIngresos() {
    this.registro.origeningresoscdetalle = null;
    this.lorgingresosaux = [{ label: '...', value: null }];
    if (this.estaVacio(this.registro.relaciondependenciacdetalle)) {
      return;
    }
    for (const i in this.lorgingresos) {
      if (this.lorgingresos.hasOwnProperty(i)) {
        const reg: any = this.lorgingresos[i];
        if (reg.value === null) {
          continue;
        }
        if (this.registro.relaciondependenciacdetalle === 'I' && reg.value === 'I') {
          this.lorgingresosaux.push({ label: reg.label, value: reg.value });
        }
        if (this.registro.relaciondependenciacdetalle !== 'I' && reg.value !== 'I') {
          this.lorgingresosaux.push({ label: reg.label, value: reg.value });
        }
      }
    }
    const opcion = this.lrelaciondependencia.find(op => op.value === this.registro.relaciondependenciacdetalle)
    if (opcion) {
      this.registro.mdatos.nrelaciondependencia = opcion.label;
    }
  }

  ngDoCheck() {
    if (!this.estaVacio(this.totalActualiza)) {
      this.registro.patrimonio = this.totalActualiza.patrimonio.toFixed(2);
      this.registro.totalactivos = this.totalActualiza.activo.toFixed(2);
      this.registro.totalpasivos = this.totalActualiza.pasivo.toFixed(2);
      this.registro.totalingresos = this.totalActualiza.ingreso.toFixed(2);
      this.registro.totalegresos = this.totalActualiza.egreso.toFixed(2);
    }
  }

  capturaTipoVivienda() {
    const opcion = this.ltipovivienda.find(op => op.value === this.registro.tipoviviendacdetalle)
    if (opcion) {
      this.registro.mdatos.ntipovivienda = opcion.label;
    }
  }

  capturaOrigenIngresos() {
    const opcion = this.lorgingresosaux.find(op => op.value === this.registro.origeningresoscdetalle)
    if (opcion) {
      this.registro.mdatos.norigeningresos = opcion.label;
    }
  }

}
