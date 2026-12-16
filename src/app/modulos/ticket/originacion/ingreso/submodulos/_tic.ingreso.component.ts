import { Component, Input, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { NgForm } from '@angular/forms';
import { LovPaisesComponent } from '@cima/modulos/generales/lov/paises/componentes/lov.paises.component';
import { LovProvinciasComponent } from '@cima/modulos/generales/lov/provincias/componentes/lov.provincias.component';
import { LovCantonesComponent } from '@cima/modulos/generales/lov/cantones/componentes/lov.cantones.component';
import { LovParroquiasComponent } from '@cima/modulos/generales/lov/parroquias/componentes/lov.parroquias.component';
import { LovCiudadesComponent } from '@cima/modulos/generales/lov/ciudades/componentes/lov.ciudades.component';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '../../../../../util/shared/shared.module';
@Component({
  selector: 'app-tic-ingreso',
  templateUrl: '_tic.ingreso.html',
  standalone: true,
  imports: [SharedModule, LovPaisesComponent, LovProvinciasComponent, LovCantonesComponent, LovParroquiasComponent, LovCiudadesComponent]
})
export class TicIngresoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('ngForm', { static: true }) ngForm: NgForm;

  @Input() esClienteSocio: boolean = false;

  @Input() personaJuridica: BaseComponent;

  @ViewChild(LovPaisesComponent, { static: false })
  private lovPaises: LovPaisesComponent;

  @ViewChild(LovProvinciasComponent, { static: false })
  private lovProvincias: LovProvinciasComponent;

  @ViewChild(LovCantonesComponent, { static: false })
  private lovCantones: LovCantonesComponent;

  @ViewChild(LovParroquiasComponent, { static: false })
  private lovParroquias: LovParroquiasComponent;

  @ViewChild(LovCiudadesComponent, { static: false })
  private lovCiudades: LovCiudadesComponent;

  public ltipoticket: SelectItem[] = [{ label: '...', value: null }];
  public lcanalrecepcion: SelectItem[] = [{ label: '...', value: null }];
  public ltipotransaccion: SelectItem[] = [{ label: '...', value: null }];
  public lestado: SelectItem[] = [{ label: '...', value: null }];
  public ltiporesolucion: SelectItem[] = [{ label: '...', value: null }];
  public lproductosservicios: SelectItem[] = [{ label: '...', value: null }];
  public lprioridad: SelectItem[] = [{ label: '...', value: null }];
  public ltiporeclamo: SelectItem[] = [{ label: '...', value: null }];
  public ltiporeclamoOrg: any[] = [];
  public lconcepto: SelectItem[] = [{ label: '...', value: null }];
  public lcatalogoAccion: SelectItem[] = [];
  public lconceptoOrg: any[] = [];

  public personalegalanonimo: boolean = false;

  public ltipopersona: SelectItem[] = [
    { label: '...', value: null },
    { label: 'Persona Natural', value: 'N' },
    { label: 'Persona Jurídica', value: 'J' }
  ];


  public esReclamoQueja: String = 'R'; // R reclamo, Q queja

  public msgserror: Message[];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TticTicket', 'TTICTICKET', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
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
    // La consulta se hace desde el componente padre.
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta(ticketid: any) {
    this.mfiltros.pk = ticketid;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    const reg = { ...this.registro };
    super.postQueryEntityBean(resp);

    if (this.estaVacio(resp.TTICTICKET)) {
      this.registro = reg;
    }
    if (!this.estaVacio(resp.DETALLE)) {
      this.registro.tipoidenticcatalogo = resp.DETALLE.tipoidentificaccatalogo;
      this.registro.tipoidenticdetalle = resp.DETALLE.tipoidentificacdetalle;
    }

    if (!this.estaVacio(resp.NATURAL)) {
      const a1 = (resp.NATURAL.apellidopaterno == null) ? "" : resp.NATURAL.apellidopaterno;
      const a2 = (resp.NATURAL.apellidomaterno == null) ? "" : resp.NATURAL.apellidomaterno;
      const n1 = (resp.NATURAL.primernombre == null) ? "" : resp.NATURAL.primernombre;
      const n2 = (resp.NATURAL.segundonombre == null) ? "" : resp.NATURAL.segundonombre;
      const nombres: String = n1 + " " + n2;
      const apellidos: String = a1 + " " + a2;
      this.registro.apellidos = apellidos.substring(0, 29);
      this.registro.nombres = nombres.substring(0, 29);
    }

    if (!this.estaVacio(resp.JURIDICA)) {
      const nombre: String = resp.JURIDICA.mdatos.nrepresentantelegal;
      let partes = nombre.split(' ');
      // Verificar la existencia de cada componente antes de extraerlo
      let apellidoPaterno = partes.length > 0 ? partes[0] : '';
      let apellidoMaterno = partes.length > 1 ? partes[1] : '';
      let nombre1 = partes.length > 2 ? partes[2] : '';
      let nombre2 = partes.length > 3 ? partes[3] : '';
      this.registro.apellidos = apellidoPaterno + ' ' + apellidoMaterno;
      this.registro.nombres = nombre1 + ' ' + nombre2;
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp);
  }

  public llenarDatosNoSocioNiCliente(esSocioCliente: boolean) {
    this.registro.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
    this.registro.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.cestado = '1';
    this.registro.esanonimo = false;
    this.registro.frecepcion = this.appService.dtoServicios.mradicacion.ftrabajo;

    if (!esSocioCliente) {
      this.registro.tipoidenticcatalogo = 7;
      this.registro.tipoidenticdetalle = "C";
    }

  }

  public cambiarTipoReclamo() {

    this.registro.cconcepto = null;
    this.mcampos.ctiporeclamo = null;
    this.ltiporeclamo = [];
    this.lconcepto = [];

    this.ltiporeclamo = this.ltiporeclamoOrg.filter(o => {
      return o.ctipoticket == this.esReclamoQueja;
    }).map(o => {
      return { label: o.nombre, value: o.pk };
    });

    this.ltiporeclamo.unshift({ label: '...', value: null });

    // Eliminar el elemento con value 'QF'
    this.ltiporeclamo = this.ltiporeclamo.filter(item => item.value !== 'QF');
  }

  public cambiarconcepto() {

    this.registro.cconcepto = null;
    this.lconcepto = [];

    this.lconcepto = this.lconceptoOrg.filter(o => {
      return o.cmodulo == parseInt(this.mcampos.cmodulo) && o.ctipoticket == this.esReclamoQueja && o.ctiporeclamo == this.mcampos.ctiporeclamo;
    }).map(o => {
      return { label: o.nombre, value: o.pk };
    });

    this.lconcepto.unshift({ label: '...', value: null });

  }

  public limpiarTipoTicket() {
    switch (this.esReclamoQueja) {
      case 'TP':
        this.mcampos.cmodulo = 7;
        this.mcampos.ctiporeclamo = 'OTP';
        this.registro.cconcepto = 'TP01';
        this.registro.ctipotransaccion = 'NC';
        this.registro.cprioridad = 1;
        break;

      case 'QA':
        this.mcampos.cmodulo = 7;
        this.mcampos.ctiporeclamo = 'OQA';
        this.registro.cconcepto = 'QA01';
        this.registro.ctipotransaccion = null;
        this.registro.cprioridad = null;
        break;

      default:
        this.mcampos.cmodulo = null;
        this.mcampos.ctiporeclamo = null;
        this.registro.cconcepto = null;
        this.registro.ctipotransaccion = null;
        this.registro.cprioridad = null;
        break;
    }
    this.registro.tipodeticket = this.esReclamoQueja;
    this.ltiporeclamo = [];
    this.lconcepto = [];
  }

  /**Muestra lov de paises */
  mostrarLovPaises(): void {
    this.lovPaises.mfiltros.pk = 'EC';
    this.lovPaises.consultar();
    this.lovPaises.showDialog();
  }

  /**Retorno de lov de paises. */
  fijarLovPaisesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpais = reg.registro.pk;
      this.registro.mdatos.npais = reg.registro.nombre;
      if (reg.registro.pk === 'EC') {
        this.registro.cpprovincia = null;
        this.registro.mdatos.nprovincia = null;
        this.registro.ccanton = null;
        this.registro.mdatos.ncanton = null;
        this.registro.cparroquia = null;
        this.registro.mdatos.nparroquia = null;
        this.registro.cciudad = null;
        this.registro.mdatos.nciudad = null;
        this.mostrarLovProvincias();
      } else {
        this.registro.cpprovincia = "00";
        this.registro.mdatos.nprovincia = ""
        this.registro.ccanton = "00";
        this.registro.mdatos.ncanton = "";
        this.registro.cparroquia = null;
        this.registro.mdatos.nparroquia = null;
        this.registro.cciudad = null;
        this.registro.mdatos.nciudad = null;
        this.mostrarLovCiudades();
      }
    }
  }

  /**Muestra lov de provincias */
  mostrarLovProvincias(): void {
    this.msgserror = [];
    if (this.estaVacio(this.registro.cpais)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PAÍS REQUERIDO' }];
      return;
    }
    this.lovProvincias.mfiltros.pk_cpais = this.registro.cpais;
    this.lovProvincias.consultar();
    this.lovProvincias.showDialog();
  }

  /**Retorno de lov de provincias. */
  fijarLovProvinciasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpprovincia = reg.registro.pk.cpprovincia;
      this.registro.mdatos.nprovincia = reg.registro.nombre;

      this.registro.ccanton = null;
      this.registro.mdatos.ncanton = null;
      this.registro.cparroquia = null;
      this.registro.mdatos.nparroquia = null;
      this.registro.cciudad = null;
      this.registro.mdatos.nciudad = null;
      this.mostrarLovCantones();
    }
  }

  /**Muestra lov de cantones */
  mostrarLovCantones(): void {
    this.msgserror = [];
    if (this.estaVacio(this.registro.cpais)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PAÍS REQUERIDO' }];
      return;
    }
    if (this.estaVacio(this.registro.cpprovincia)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PROVINCIA REQUERIDO' }];
      return;
    }
    this.lovCantones.mfiltros.pk_cpais = this.registro.cpais;
    this.lovCantones.mfiltros.pk_cpprovincia = this.registro.cpprovincia;
    this.lovCantones.consultar();
    this.lovCantones.showDialog();
  }

  /**Retorno de lov de cantones. */
  fijarLovCantonesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.ccanton = reg.registro.pk.ccanton;
      this.registro.mdatos.ncanton = reg.registro.nombre;

      this.registro.cparroquia = null;
      this.registro.mdatos.nparroquia = null;
      this.registro.cciudad = null;
      this.registro.mdatos.nciudad = null;
      this.mostrarLovParroquias();
    }
  }

  /**Muestra lov de parroquias */
  mostrarLovParroquias(): void {
    this.msgserror = [];
    if (this.estaVacio(this.registro.cpais)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PAÍS REQUERIDO' }];
      return;
    }
    if (this.estaVacio(this.registro.cpprovincia)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PROVINCIA REQUERIDO' }];
      return;
    }
    if (this.estaVacio(this.registro.ccanton)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'CANTÓN REQUERIDO' }];
      return;
    }
    this.lovParroquias.mfiltros.pk_cpais = this.registro.cpais;
    this.lovParroquias.mfiltros.pk_cpprovincia = this.registro.cpprovincia;
    this.lovParroquias.mfiltros.pk_ccanton = this.registro.ccanton;
    this.lovParroquias.consultar();
    this.lovParroquias.showDialog();
  }

  /**Retorno de lov de parroquias. */
  fijarLovParroquiasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cparroquia = reg.registro.pk.cparroquia;
      this.registro.mdatos.nparroquia = reg.registro.nombre;
      this.mostrarLovCiudades();
    }
  }

  /**Muestra lov de ciudades */
  mostrarLovCiudades(): void {
    this.msgserror = [];
    if (this.estaVacio(this.registro.cpais)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PAÍS REQUERIDO' }];
      return;
    }
    if (this.estaVacio(this.registro.cpprovincia)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'PROVINCIA REQUERIDO' }];
      return;
    }
    if (this.estaVacio(this.registro.ccanton)) {
      this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'CANTÓN REQUERIDO' }];
      return;
    }
    this.lovCiudades.mfiltros.pk_cpais = this.registro.cpais;
    this.lovCiudades.mfiltros.pk_cpprovincia = this.registro.cpprovincia;
    this.lovCiudades.mfiltros.pk_ccanton = this.registro.ccanton;
    this.lovCiudades.consultar();
    this.lovCiudades.showDialog();
  }

  /**Retorno de lov de ciudades. */
  fijarLovCiudadesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cciudad = reg.registro.pk.cciudad;
      this.registro.mdatos.nciudad = reg.registro.nombre;
    }
  }

  handleChange(event: any) {
    if (event.index != 1) {
      this.personalegalanonimo = false;
    } else {
      this.personalegalanonimo = true;
    }
  }

}
