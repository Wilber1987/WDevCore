//@ts-check
import { WOrtograficValidation } from "../../WModules/WOrtograficValidation.js";

/**
 * @typedef {Object} FormStep
 * @property {string} Name
 * @property {HTMLElement} Container
 * @property {string[]} Propertys propiedades que se validan en este paso
 */

/** Controla la navegación "paso a paso" de un WForm */
export class FormStepper {
    /**
     * @param {FormStep[]} Steps
     * @param {Object} Options
     * @param {number} Options.CurrentStep paso inicial
     * @param {(Propertys: string[], ObjectF: any) => boolean} Options.ValidateStep
     * @param {() => any} Options.GetObject objeto que se está editando
     * @param {(index: number) => void} Options.OnStepChange
     */
    constructor(Steps, { CurrentStep = 0, ValidateStep, GetObject, OnStepChange }) {
        this.Steps = Steps;
        this.ValidateStep = ValidateStep;
        this.GetObject = GetObject;
        this.OnStepChange = OnStepChange;
        this.CurrentStep = Math.min(CurrentStep, Steps.length - 1);

        this.Header = this.CreateElement("div", "step-header");
        this.Indicators = Steps.map((step, index) => {
            const indicator = this.CreateButton("step-indicator", "", () => this.GoTo(index));
            const number = this.CreateElement("span", "step-number", `${index + 1}`);
            const name = this.CreateElement("span", "step-name", WOrtograficValidation.es(step.Name));
            indicator.append(number, name);
            this.Header.append(indicator);
            return indicator;
        });

        this.Footer = this.CreateElement("div", "step-footer");
        this.BtnPrevious = this.CreateButton("Btn step-previous", "ANTERIOR", () => this.GoTo(this.CurrentStep - 1));
        this.BtnNext = this.CreateButton("Btn step-next", "SIGUIENTE", () => this.GoTo(this.CurrentStep + 1));
        this.Footer.append(this.BtnPrevious, this.BtnNext);

        this.Show(this.CurrentStep);
    }

    get IsLastStep() {
        return this.CurrentStep == this.Steps.length - 1;
    }

    /** Retroceder es libre; avanzar exige que los pasos intermedios sean válidos
     * @param {number} index
     */
    GoTo(index) {
        if (index < 0 || index >= this.Steps.length) return;
        for (let i = this.CurrentStep; i < index; i++) {
            if (!this.CheckStep(i, this.GetObject())) return;
        }
        this.Show(index);
    }

    /** Valida todos los pasos y se posiciona en el primero con errores
     * @param {any} ObjectF
     */
    ValidateAll(ObjectF) {
        return this.Steps.every((_, index) => this.CheckStep(index, ObjectF));
    }

    /**
     * @param {number} index
     * @param {any} ObjectF
     */
    CheckStep(index, ObjectF) {
        const { Propertys } = this.Steps[index];
        if (this.ValidateStep(Propertys, ObjectF)) return true;
        this.Show(index);
        // se valida de nuevo con el paso ya visible para que el control reciba el foco
        this.ValidateStep(Propertys, ObjectF);
        return false;
    }

    /** @param {number} index */
    Show(index) {
        this.CurrentStep = index;
        this.Steps.forEach((step, i) => {
            step.Container.style.display = i == index ? "" : "none";
            this.Indicators[i].classList.toggle("active", i == index);
            this.Indicators[i].classList.toggle("completed", i < index);
        });
        this.BtnPrevious.style.visibility = index == 0 ? "hidden" : "visible";
        this.BtnNext.style.display = this.IsLastStep ? "none" : "";
        this.OnStepChange(index);
    }

    /**
     * @param {string} tag
     * @param {string} className
     * @param {string} [text]
     */
    CreateElement(tag, className, text = "") {
        const element = document.createElement(tag);
        element.className = className;
        element.textContent = text;
        return element;
    }

    /**
     * @param {string} className
     * @param {string} text
     * @param {() => void} action
     */
    CreateButton(className, text, action) {
        const button = /** @type {HTMLButtonElement} */ (this.CreateElement("button", className, text));
        button.type = "button";
        button.onclick = action;
        return button;
    }
}
