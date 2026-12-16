import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '../../../../../../personas/lov/personas/componentes/lov.personas.component';
import { SolicitudComponent } from '../../datosgenerales/componentes/_solicitud.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-personas-relacion',
  templateUrl: '_personasRelacion.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent]
})
export class PersonasRelacionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  public lrelacion: SelectItem[] = [{ label: '...', value: null }];

  private _lregistrosaux: any[];

  private estadoComponent: any;

  private numerocodeudores: any;

  @Input()
  solicitud: SolicitudComponent;

  @Output() lregistroauxevent = new EventEmitter<any>();

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarSolicitudPersona', 'TCARSOLICITUDPERSONA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.llamarnuevo = false;
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    if (this.estaVacio(this.mcampos.cpersona)) {
      this.mostrarMensajeError('PERSONA REQUERIDA');
      return;
    }
    super.crearNuevo();
    this.registro.pk.csolicitud = this.mfiltros.pk_csolicitud;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  actualizar() {
    if (this.verificartipogarantia() && !this.estaVacio(this.numerocodeudores) && this.registro.crelacion === 1) {
      const cantidad = this.lregistros.filter(reg => reg.crelacion === 1).length;
      if (cantidad >= this.numerocodeudores) {
        return this.mostrarMensajeError(`SOLO SE PERMITE INGRESAR HASTA ${this.numerocodeudores} CODEUDORES.`);
      }
    }

    super.actualizar();
    this.fijarPerRel(this.registro.crelacion);
    this.enviaAccionTratamientoDatos('actualizar');
  }

  fijarPerRel(crelacion: any) {
    for (const i in this.lrelacion) {
      if (this.lrelacion.hasOwnProperty(i)) {
        const reg: any = this.lrelacion[i];
        if (reg !== undefined && reg.value !== null && reg.value === Number(crelacion)) {
          this.registro.mdatos.nrelacion = reg.label;
        }
      }
    }

  }

  eliminar() {
    super.eliminar();
    this.enviaAccionTratamientoDatos('eliminar');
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

  public consultarAnterior() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    super.consultarAnterior();
  }

  public consultarSiguiente() {
    if (!this.validaFiltrosRequeridos()) {
      return;
    }
    super.consultarSiguiente();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TcarRelacionPersona', 'nombre', 'nrelacion', 'i.pk = t.crelacion');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.pk.cpersona');
    consulta.addSubquery('TperVinculacionFamiliar', 'pk.cpersonavinculada', 'cpersonavinculadaconyuge', 'i.pk.cpersona = t.pk.cpersona and i.ctipovinculacion in (5, 22)');
    consulta.addSubqueryPorSentencia('select p.nombre from TperPersonaDetalle p where (p.pk.ccompania, p.pk.cpersona) = (select a.pk.ccompania, a.pk.cpersonavinculada from TperVinculacionFamiliar a where a.pk.cpersona = t.pk.cpersona and a.ctipovinculacion in (5, 22) )', 'ncogarante');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    this.enviaAccionTratamientoDatos('postQuery');
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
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
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }


  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.pk.cpersona = reg.registro.cpersona;
      this.registro.mdatos.npersona = reg.registro.nombre;
    }
  }



  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const consultaRelacionPersona = super.crearConsulta('TcarRelacionPersona', 'Y', 't.nombre', {}, {});
    consultaRelacionPersona.cantidad = 50;
    this.addConsultaCatalogos('PERSONASRELACION', consultaRelacionPersona, this.lrelacion, super.llenaListaCatalogo);

    const mfiltroparametros = {
      "pk_codigo": "NUMERO_MAXIMO_CODEUDORES"
    };
    const consultaParametros = super.crearConsulta('TcarParametros', 'Y', 't.nombre', mfiltroparametros, null, null);
    this.addConsultaCatalogos('TCARPARAMETROS', consultaParametros, null, null);

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp: any) {
    if (resp.cod === 'OK') {
      if (!this.estaVacio('TCARPARAMETROS')) {
        this.numerocodeudores = resp.TCARPARAMETROS[0].numero;
      }
    }
  }

  /**
   * Retorna la lista de registros.
   */
  get lregistrosaux() {
    return this._lregistrosaux;
  }

  /**
 * Actualiza la lista de registros y emite un evento para informar al componente padre del cambio.
 */
  set lregistrosaux(value: any[]) {
    this._lregistrosaux = value;
    this.lregistroauxevent.emit({ registros: this._lregistrosaux, listaPersonaRelacion: this.lregistros, estado: this.estadoComponent });
  }

  /**
   * Metodo para detectar cuando se ha realizado un cambio en la lista: eliminar, modificar, ingresar
   * @param accion 
   */
  enviaAccionTratamientoDatos(event: any) {
    this.estadoComponent = event;
    this.lregistrosaux = this.registro;
  }

  verificartipogarantia(): boolean {
    return this.solicitud?.registro?.clasegarantiacdetalle === 'CO';
  }

}
